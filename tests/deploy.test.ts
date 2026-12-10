/**
 * The deployment contract, as tests rather than as hope.
 *
 * There is no Docker daemon in this environment, so the nginx config cannot be
 * executed here — it is executed in CI (`.github/workflows/docker.yml`, job
 * "run the image"). What *can* be checked locally is the part that actually goes
 * wrong: that the config expresses the same routing and header rules as the
 * reference server, and that the compose file keeps the safety flags.
 *
 * The reference is `scripts/serve-dist.mjs`: it is what the preview and the
 * documentation are verified against, so agreement with it is the definition of
 * "correct" for a self-hosted copy.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SITE_URL, isSelfHosted, resolveSiteUrl } from '../src/lib/site-url';

const nginx = readFileSync('deploy/nginx/default.conf', 'utf8');
const headers = readFileSync('deploy/nginx/snippets/open-nucmed-headers.conf', 'utf8');
const compose = readFileSync('docker-compose.yml', 'utf8');
const dockerfile = readFileSync('Dockerfile', 'utf8');
const reference = readFileSync('scripts/serve-dist.mjs', 'utf8');
const publicHeaders = readFileSync('public/_headers', 'utf8');

/** Directives only: a comment cannot break a check, and cannot satisfy one. */
const directives = nginx.replace(/#[^\n]*/g, '');

const headerValue = (source: string, name: string) => {
  const match = source.match(new RegExp(`add_header ${name} "([^"]+)"`, 'i'));
  return match?.[1] ?? null;
};

describe('nginx config: routing', () => {
  it('resolves a directory route to its index.html without a redirect', () => {
    // The 301 regression CI caught: `$uri/` answers /academie/hotlab with a
    // redirect, while the reference server answers 200.
    expect(directives).toMatch(/try_files \$uri\/index\.html \$uri =404/);
    expect(directives).not.toMatch(/try_files[^;]*\$uri\/\s/);
  });

  it('never falls back to a catch-all that would 200 a typo', () => {
    expect(directives).not.toMatch(/try_files[^;]*\/index\.html\s*;/);
    expect(directives).toMatch(/error_page 404 \/404\.html/);
  });

  it('serves the root without a directory redirect', () => {
    expect(directives).toMatch(/location = \/ \{/);
  });

  it('turns a 403 into a 404 so a denied path does not confirm existence', () => {
    expect(directives).toMatch(/error_page 403 =404 \/404\.html/);
  });

  it('caches hashed assets for a year and HTML not at all', () => {
    expect(nginx).toMatch(/location \/assets\//);
    expect(nginx).toMatch(/immutable/);
    expect(nginx).toMatch(/max-age=0, must-revalidate/);
  });

  it('stays a static server: no proxying, no directory listing, no version banner', () => {
    expect(directives).not.toMatch(/proxy_pass/);
    expect(directives).toContain('autoindex off');
    expect(directives).toContain('server_tokens off');
  });

  it('listens on the port the compose file publishes', () => {
    expect(directives).toMatch(/listen 8080/);
    const published = compose.match(/\$\{OPEN_NUCMED_PORT:-(\d+)\}:(\d+)/);
    expect(published?.[2]).toBe('8080');
  });
});

describe('nginx config: headers', () => {
  const required = [
    'Content-Security-Policy',
    'Strict-Transport-Security',
    'X-Content-Type-Options',
    'X-Frame-Options',
    'Referrer-Policy',
    'Permissions-Policy',
    'Cross-Origin-Opener-Policy',
    'Cross-Origin-Resource-Policy',
    'X-Permitted-Cross-Domain-Policies',
  ];

  it.each(required)('sends %s', (name) => {
    expect(headers).toContain(`add_header ${name} `);
  });

  it.each(required.filter((name) => name !== 'Strict-Transport-Security'))(
    'sends %s with `always`, so a 404 carries it too',
    (name) => {
      const line = headers.split('\n').find((l) => l.startsWith(`add_header ${name} `));
      expect(line?.trim().endsWith('always;')).toBe(true);
    }
  );

  it('repeats the header set in every location that sets its own header', () => {
    // nginx replaces rather than merges the inherited add_header list.
    const locations = directives.split(/location [^{]+\{/).slice(1);
    for (const block of locations) {
      if (/add_header/.test(block)) {
        expect(block).toContain('include /etc/nginx/snippets/open-nucmed-headers.conf;');
      }
    }
  });

  it('uses the same CSP as the static hosts', () => {
    const csp = headerValue(headers, 'Content-Security-Policy');
    expect(csp).not.toBeNull();
    expect(csp).toBe(publicHeaders.match(/Content-Security-Policy: (.+)/)?.[1]);
    // The reference server deliberately omits frame-ancestors (it is iframed);
    // production — and therefore self-hosting — must not.
    expect(csp).toContain("frame-ancestors 'none'");
    // (`serve-dist.mjs` mentions it only in a comment explaining the difference.)
    expect(reference).toMatch(/const CSP = \[[\s\S]*?\]\.join/);
    expect(reference.match(/const CSP = \[([\s\S]*?)\]\.join/)?.[1]).not.toContain(
      'frame-ancestors'
    );
  });

  it('keeps HSTS, referrer and permissions policy identical to the static hosts', () => {
    for (const name of ['Strict-Transport-Security', 'Referrer-Policy', 'Permissions-Policy']) {
      const expected = publicHeaders.match(new RegExp(`${name}: (.+)`))?.[1];
      expect(headerValue(headers, name)).toBe(expected);
    }
  });
});

describe('container runtime', () => {
  it('serves from the unprivileged nginx image on a non-root user', () => {
    expect(dockerfile).toMatch(/nginxinc\/nginx-unprivileged/);
    expect(dockerfile).toMatch(/^USER 101$/m);
  });

  it('installs from the lockfile only', () => {
    expect(dockerfile).toContain('npm ci');
    expect(dockerfile).not.toMatch(/npm install/);
  });

  it('copies the finished build, not the sources, into the runtime stage', () => {
    expect(dockerfile).toMatch(/COPY --from=builder[^\n]*dist\/client/);
    const runtime = dockerfile.slice(dockerfile.indexOf('AS runtime'));
    expect(runtime).not.toMatch(/COPY --from=builder[^\n]*\bsrc\b/);
  });

  it('runs the same gate inside the build', () => {
    // The typecheck is part of `npm run build`; the rest goes through a `run`
    // helper so one layer can name the check that failed. Asserting on the helper
    // keeps this test about what runs, not about how it is spelled.
    expect(dockerfile).toContain('npm run build');
    for (const check of [
      'test -- --reporter=verbose',
      'verify',
      'check:a11y',
      'check:budget',
      'check:copy',
      'check:security',
      'check:css',
      'check:content',
      'smoke',
    ]) {
      expect(dockerfile, check).toContain(`run ${check}`);
    }
  });

  it('runs the whole gate in the image, with no switch that skips it', () => {
    // The gate used to be conditional (GATE=full|none) so that the emulated arm64
    // leg could skip it. With a native ARM runner that exception has no user, and
    // an escape hatch with no user is the one that gets used by accident later: a
    // `GATE=none` build looks like a green one in the log.
    expect(dockerfile).not.toMatch(/ARG GATE/);
    expect(dockerfile).not.toMatch(/GATE=\$GATE/);
    const workflow = readFileSync('.github/workflows/docker.yml', 'utf8');
    expect(workflow).not.toContain('GATE');

    // Whatever runs the build, every check is still inside it.
    for (const check of [
      'test -- --reporter=verbose',
      'verify',
      'check:a11y',
      'check:budget',
      'check:copy',
      'check:security',
      'check:css',
      'check:content',
      'smoke',
    ]) {
      expect(dockerfile).toContain(`run ${check}`);
    }

    // Without dist/client the runtime stage would be empty, and an empty image is
    // worse than an unbuilt one.
    const builder = dockerfile.slice(dockerfile.indexOf('AS builder'));
    expect(builder).toMatch(/^RUN npm run build$/m);
  });

  it('never emulates one architecture on the other', () => {
    // QEMU is what made the arm64 leg useless: ~15x slower, cancelled at its
    // timeout before it tested anything, and then given a gate-skip to fit. A
    // runner of the right architecture removes the reason for both. GitHub hosts
    // ARM runners for public repositories at no cost, so this is free and it
    // tests the platform the NAS actually runs.
    const workflow = readFileSync('.github/workflows/docker.yml', 'utf8');
    expect(workflow).not.toMatch(/setup-qemu/);
    expect(workflow).toContain('runs-on: ${{ matrix.runner }}');
    expect(workflow).toMatch(/platform: linux\/amd64\n\s+runner: ubuntu-latest/);
    expect(workflow).toMatch(/platform: linux\/arm64\n\s+runner: ubuntu-24\.04-arm/);
  });

  it('keeps the container read-only, capability-free and restartable', () => {
    expect(compose).toContain('read_only: true');
    expect(compose).toContain('cap_drop:');
    expect(compose).toContain('no-new-privileges:true');
    expect(compose).toContain('restart: unless-stopped');
    // nginx needs writable cache/run dirs even when the rootfs is read-only.
    expect(compose).toMatch(/tmpfs:/);
    expect(compose).toMatch(/\/var\/cache\/nginx/);
    expect(compose).toMatch(/\/var\/run/);
  });

  it('does not require any secret to build or run', () => {
    expect(compose).not.toMatch(/secrets:|PASSWORD|TOKEN|API_KEY/i);
    expect(dockerfile).not.toMatch(/ENV .*(TOKEN|PASSWORD|SECRET)/i);
  });
});

describe('self-hosted origin (SITE_URL)', () => {
  // The self-hosted story is only complete if the copy canonicalises to *its own*
  // domain. A hospital running this image must not hand Google 45 URLs that
  // belong to open-nucmed.org, and its shared links must show its own preview.
  it('accepts an absolute origin and strips a trailing slash', () => {
    expect(resolveSiteUrl('https://nucleair.ziekenhuis.nl/')).toBe(
      'https://nucleair.ziekenhuis.nl'
    );
    expect(resolveSiteUrl('https://nucleair.ziekenhuis.nl')).toBe('https://nucleair.ziekenhuis.nl');
    expect(resolveSiteUrl(' http://10.0.0.9:8080 ')).toBe('http://10.0.0.9:8080');
  });

  it('falls back to the public site when unset', () => {
    expect(resolveSiteUrl(undefined)).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl('')).toBe(DEFAULT_SITE_URL);
  });

  it('refuses anything that would corrupt every concatenated URL', () => {
    // A path, a bare host or a relative value all produce broken canonicals.
    for (const bad of [
      'open-nucmed.org',
      'nucleair.ziekenhuis.nl/portal',
      'https://x.nl/a',
      'ftp://x.nl',
    ]) {
      expect(() => resolveSiteUrl(bad)).toThrow(/absolute origin/);
    }
  });

  it('recognises a copy as self-hosted, and the public site as not', () => {
    expect(isSelfHosted(DEFAULT_SITE_URL)).toBe(false);
    expect(isSelfHosted('https://nucleair.ziekenhuis.nl')).toBe(true);
  });

  it('treats an empty SITE_URL as unset at every call site', () => {
    // The Dockerfile passes SITE_URL="" by default. `??` would let that empty
    // string win and empty out every canonical URL — this was a real CI failure,
    // so the call sites use `||` and this test keeps them that way.
    for (const file of ['vite.config.ts', 'scripts/gen-sitemap.mjs', 'scripts/verify-dist.mjs']) {
      const source = readFileSync(file, 'utf8');
      expect(source).toMatch(/process\.env\.SITE_URL \|\|/);
      expect(source).not.toMatch(/process\.env\.SITE_URL \?\?/);
    }
  });

  it('has exactly one definition of the default origin', () => {
    // vite.config.ts, gen-sitemap and verify-dist must import the constant rather
    // than repeating the literal, or a self-hosted build passes a gate that
    // checked the wrong domain.
    for (const file of ['vite.config.ts', 'scripts/gen-sitemap.mjs', 'scripts/verify-dist.mjs']) {
      expect(readFileSync(file, 'utf8')).toContain('site-url');
    }
    // The prerender rewrites canonical/og:url/JSON-LD per route from SITE.url, so
    // the literal in the shell cannot reach the output — assert that it is SITE
    // that drives it, not a string in the template.
    const prerender = readFileSync('scripts/prerender.tsx', 'utf8');
    expect(prerender).toContain('${SITE.url}');
    expect(prerender).toContain(`$('link[rel="canonical"]').attr('href', canonical)`);
  });
});
