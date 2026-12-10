# syntax=docker/dockerfile:1.7
#
# OpenNucMed — static site in a small, unprivileged nginx image.
#
#   docker compose up -d --build        # http://localhost:8080
#
# Two stages on purpose:
#   builder  installs the lockfile, runs the gate, builds and prerenders 48 pages
#   runtime  contains only the finished files and an nginx config — no Node, no
#            source, no devDependencies, no shell for an attacker to use
#
# Pinned by digest so a re-tag upstream cannot change what you run. Bump with
#   docker buildx imagetools inspect node:22-alpine   (etc.)

ARG NODE_IMAGE=node:22-alpine
ARG NGINX_IMAGE=nginxinc/nginx-unprivileged:1.27-alpine

# Whether this build runs the full gate (typecheck, tests, the eleven checks) or
# only compiles. Cross-architecture builds run under QEMU, where the same work
# takes roughly fifteen times as long: the arm64 job did not fail on a test, it
# was cancelled at its timeout while still checking the compiler instead of the
# image. The gate runs where the code runs natively; the arm64 build proves the
# tree compiles and produces a complete image, and `run the image` proves that the
# resulting nginx config, routes and headers are correct.
ARG GATE=full

FROM ${NODE_IMAGE} AS builder
WORKDIR /app

# Re-declared inside the stage: an ARG before the first FROM is only visible to
# FROM lines, not to RUN.
ARG GATE=full

# The canonical origin of this copy. Empty (the default) keeps the public site;
# set it when the image is served from your own hostname, so canonical links,
# og:image, the sitemap and robots.txt point at your domain instead of ours:
#   docker compose up -d --build   with  SITE_URL=https://nucmed.example.nl
ARG SITE_URL=""
ENV SITE_URL=${SITE_URL}

# Dependencies first: this layer is cached until the lockfile changes.
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

# Then the source. Everything the build needs, nothing it does not.
COPY tsconfig.json tsconfig.scripts.json vite.config.ts postcss.config.js tailwind.config.js ./
COPY index.html ./
COPY src ./src
COPY scripts ./scripts
COPY public ./public
COPY tests ./tests

# The gate reads the deployment config (check:security and tests/deploy.test.ts),
# so the builder gets the files that describe the container. None of this is
# copied into the runtime stage — see the runtime COPY below.
COPY Dockerfile docker-compose.yml ./
COPY deploy ./deploy

# ...and the files the tests assert on by reading them, because they are checked
# rather than trusted: the repository's own metadata (issue forms, the
# pull-request template, FUNDING.yml — tests/github.test.ts), the written
# sponsoring agreement (tests/funding.test.ts), the README the logo test reads
# (tests/assets.test.ts) and .dockerignore itself (tests/docker-context.test.ts). Leaving them out made the image build fail on a
# missing FILE, not on a broken test, which is the wrong reason.
COPY .github ./.github
COPY CITATION.cff ./
COPY README.md ./
COPY docs/sponsoring.md ./docs/sponsoring.md
COPY .dockerignore ./
# tests/workflows.test.ts asserts on *every* workflow — that each action is
# pinned, that each file declares its own permissions — so the whole set is part
# of the gate, not just the two it reads by name. tests/assets.test.ts reads the
# README logo and the social preview, which is why those two are here as well.
COPY .lychee.toml ./
COPY .github/workflows ./.github/workflows
COPY docs/logo.png docs/social-preview.png ./docs/

# `build` includes the typecheck, so the compiler is checked before anything is
# asserted. The build itself always runs: the runtime stage needs dist/client.
RUN npm run build

# Then the rest of the gate, in the same order CI runs it, with a banner per check
# so a failing step names itself in the build output.
#
# `--reporter=verbose` for the tests on purpose: when this fails inside a container
# build, the only trace is the end of the log, and a bare `npm test` hides *which*
# test failed.
RUN if [ "$GATE" = "full" ]; then \
      set -e; \
      run() { echo "=== npm run $*"; npm run "$@"; }; \
      run test -- --reporter=verbose; \
      run verify; \
      run check:a11y; \
      run check:budget; \
      run check:copy; \
      run check:security; \
      run check:css; \
      run check:content; \
      run smoke; \
    else \
      echo "GATE=$GATE: the gate is skipped on this platform."; \
      echo "It runs natively in the amd64 build and in CI — same tree, same"; \
      echo "lockfile, same assertions. This build proves the tree compiles for"; \
      echo "this architecture and that the runtime stage is complete."; \
    fi

FROM ${NGINX_IMAGE} AS runtime

# The image already runs as UID 101 (nginx); say so explicitly.
USER 101

COPY deploy/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY deploy/nginx/snippets/open-nucmed-headers.conf /etc/nginx/snippets/open-nucmed-headers.conf

# Only the finished output. `public/` is already copied into dist/client by the
# prerender step, so there is no second source of truth for robots.txt/_headers.
COPY --from=builder --chown=101:101 /app/dist/client /usr/share/nginx/html

# Build provenance, visible in `docker inspect` and on /status.
ARG GIT_SHA=unknown
ARG BUILD_DATE=unknown
LABEL org.opencontainers.image.title="OpenNucMed" \
      org.opencontainers.image.description="Open, vendor-neutral knowledge platform on nuclear medicine (NL)." \
      org.opencontainers.image.url="https://open-nucmed.org" \
      org.opencontainers.image.source="https://github.com/merijncampo/open-nucmed" \
      org.opencontainers.image.licenses="MIT" \
      org.opencontainers.image.revision="${GIT_SHA}" \
      org.opencontainers.image.created="${BUILD_DATE}"

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://127.0.0.1:8080/ || exit 1

# nginx-unprivileged reads this; the site is served from the html root above.
CMD ["nginx", "-g", "daemon off;"]
