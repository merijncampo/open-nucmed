/** Generate public, read-only agent exports from the final prerendered output.
 * Only sitemap-listed pages are exported. Run after prerender/sitemap generation.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { JSDOM } from 'jsdom';
import { PROCEDURES } from '../src/content/procedures';
import { THERAPIES } from '../src/content/therapies';
import { RADIONUCLIDES } from '../src/content/radionuclides';
import { FAQS, GLOSSARY, HOSPITALS, UPDATES, VACANCIES } from '../src/content/library';
import { ACADEMY_MODULES, CASES, QUIZ_QUESTIONS } from '../src/content/academy';
import { LESSONS } from '../src/content/lessons';
import { SOURCES } from '../src/content/sources';
import { SITE } from '../src/content/site';
import { DEFAULT_SITE_URL } from '../src/lib/site-url';

const root = join(process.cwd(), 'dist/client');
const sitemap = new JSDOM(readFileSync(join(root, 'sitemap.xml'), 'utf8'), {
  contentType: 'text/xml',
});
const urls = Array.from(
  sitemap.window.document.querySelectorAll('loc'),
  (el) => el.textContent || ''
);
sitemap.window.close();
if (!urls.length) throw new Error('No sitemap URLs found; build the site first.');
const clean = (text: string) => text.replace(/\s+/g, ' ').trim();
const escape = (text: string) => text.replace(/([\\\[\]])/g, '\\$1');

// Convert semantic content, not the surrounding navigation or transient controls.
function markdown(element: Element, pageUrl: string): string {
  const inline = (node: Node): string => {
    if (node.nodeType === 3) return node.textContent || '';
    if (node.nodeType !== 1) return '';
    const el = node as Element;
    const tag = el.tagName.toLowerCase();
    if (['script', 'style', 'svg', 'input', 'select', 'textarea'].includes(tag)) return '';
    if (el.getAttribute('aria-hidden') === 'true' || el.classList.contains('sr-only')) return '';
    const text = Array.from(el.childNodes, (child) => {
      const value = inline(child);
      return child.nodeType === 1 && (child as Element).classList.contains('block')
        ? ` ${value} `
        : value;
    }).join('');
    if (tag === 'a' && clean(text)) {
      const href = el.getAttribute('href');
      if (href && !/^(javascript|data):/i.test(href)) {
        return `[${escape(clean(text))}](${new URL(href, pageUrl).href})`;
      }
    }
    return text;
  };
  const blocks: string[] = [];
  const visit = (el: Element) => {
    const tag = el.tagName.toLowerCase();
    if (['script', 'style', 'nav', 'form', 'svg'].includes(tag)) return;
    if (el.getAttribute('aria-hidden') === 'true' || el.classList.contains('sr-only')) return;
    if (/^h[1-6]$/.test(tag)) {
      const text = clean(inline(el));
      if (text) blocks.push(`${'#'.repeat(Number(tag[1]))} ${text}`);
      return;
    }
    if (['p', 'li', 'dt', 'dd', 'blockquote'].includes(tag)) {
      const text = clean(inline(el));
      if (text) blocks.push(`${tag === 'li' ? '- ' : ''}${text}`);
      return;
    }
    // Preserve text in semantic labels and table cells that are not paragraphs.
    if (['th', 'td', 'summary', 'button'].includes(tag)) {
      const text = clean(inline(el));
      if (text) blocks.push(text);
      return;
    }
    for (const child of Array.from(el.childNodes)) {
      if (child.nodeType === 1) visit(child as Element);
      else if (child.nodeType === 3) {
        const text = clean(child.textContent || '');
        if (text) blocks.push(text);
      }
    }
  };
  visit(element);
  return blocks.join('\n\n');
}

const pages: { path: string; url: string; markdown: string; title: string; description: string }[] =
  [];
for (const url of urls) {
  const parsed = new URL(url);
  if (parsed.origin !== new URL(SITE.url).origin) throw new Error(`Foreign sitemap URL: ${url}`);
  const basePath = new URL(SITE.url).pathname.replace(/\/$/, '');
  if (basePath && !parsed.pathname.startsWith(`${basePath}/`))
    throw new Error(`URL outside base path: ${url}`);
  const path = parsed.pathname.slice(basePath.length).replace(/\/$/, '') || '/';
  if (path.includes('..')) throw new Error(`Invalid sitemap path: ${path}`);
  const htmlPath = path === '/' ? join(root, 'index.html') : join(root, path, 'index.html');
  if (!existsSync(htmlPath)) throw new Error(`Missing prerendered page: ${path}`);
  const dom = new JSDOM(readFileSync(htmlPath, 'utf8'), { url });
  const doc = dom.window.document;
  if (doc.querySelector('meta[name="robots"]')?.getAttribute('content')?.includes('noindex')) {
    throw new Error(`Noindex page in sitemap: ${path}`);
  }
  const main = doc.querySelector('main');
  if (!main) throw new Error(`No main content: ${path}`);
  const title =
    clean(markdown(doc.querySelector('h1') || main, url).replace(/^#+\s*/, '')) || doc.title;
  const description = doc.querySelector('meta[name="description"]')?.getAttribute('content') || '';
  const mdPath = path === '/' ? '/index.md' : `${path}.md`;
  const mdUrl = `${SITE.url}${mdPath}`;
  const body = markdown(main, url);
  if (!body) throw new Error(`Empty Markdown: ${path}`);
  const full = `<!-- Statische momentopname; interactieve onderdelen kunnen ontbreken. -->\n\n${body}\n`;
  const dest = join(root, mdPath);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, full);
  doc.querySelectorAll('link[rel="alternate"][type="text/markdown"]').forEach((el) => el.remove());
  const alternate = doc.createElement('link');
  alternate.rel = 'alternate';
  alternate.type = 'text/markdown';
  alternate.href = mdUrl;
  doc.head.appendChild(alternate);
  writeFileSync(htmlPath, dom.serialize());
  pages.push({ path, url, markdown: mdUrl, title, description });
  dom.window.close();
}

const disclaimer =
  'Algemene voorlichting en onderwijs, niet als persoonlijk medisch advies. Volg de instructies van uw eigen behandelteam. Medische deskundigenbeoordeling is niet voor alle inhoud gedocumenteerd.';
const llms = [
  '# Nucleaire Geneeskunde Info',
  '',
  '> Nederlandstalige informatie en onderwijs over nucleaire geneeskunde.',
  '',
  disclaimer,
  '',
  '## Pagina’s',
  '',
  ...pages.map((p) => `- [${escape(p.title)}](${p.markdown}): ${p.description}`),
  '',
  '## Overig',
  '',
  `- [Alle pagina’s gebundeld](${SITE.url}/llms-full.txt): statische tekst, zonder interactieve toestanden.`,
  `- [Gestructureerde inhoud](${SITE.url}/api/site-data.json): alleen openbare gegevens.`,
  `- [Sitemap](${SITE.url}/sitemap.xml): canonieke indexeerbare routes.`,
  '',
].join('\n');
writeFileSync(join(root, 'llms.txt'), llms);
if (SITE.url === DEFAULT_SITE_URL) writeFileSync('public/llms.txt', llms);
writeFileSync(
  join(root, 'llms-full.txt'),
  `# Nucleaire Geneeskunde Info — volledige tekst\n\n${disclaimer}\n\n` +
    pages
      .map(
        (p) =>
          `---\n\nBron: ${p.url}\n\n${readFileSync(join(root, p.path === '/' ? 'index.md' : `${p.path}.md`), 'utf8')}`
      )
      .join('\n')
);
mkdirSync(join(root, 'api'), { recursive: true });
writeFileSync(
  join(root, 'api/site-data.json'),
  JSON.stringify(
    {
      version: 1,
      site: { name: SITE.name, url: SITE.url, language: 'nl', disclaimer },
      pages,
      procedures: PROCEDURES,
      therapies: THERAPIES,
      radionuclides: RADIONUCLIDES,
      faq: FAQS,
      glossary: GLOSSARY,
      updates: UPDATES,
      academy: ACADEMY_MODULES,
      lessons: LESSONS,
      quizQuestions: QUIZ_QUESTIONS,
      teachingCases: { notice: 'Synthetische onderwijscasus, geen patiëntgegevens.', items: CASES },
      hospitals: {
        notice: 'De gegevens kunnen verouderd zijn; controleer bij de betreffende afdeling.',
        items: HOSPITALS,
      },
      exampleVacancies: {
        notice: 'Illustratieve voorbeeldvacatures; dit zijn geen bevestigde openstaande functies.',
        items: VACANCIES,
      },
      generalSources: SOURCES,
    },
    null,
    2
  ) + '\n'
);
copyFileSync('AGENTS.md', join(root, 'AGENTS.md'));
writeFileSync(join(root, '.nojekyll'), '');
mkdirSync(join(root, '.well-known'), { recursive: true });
writeFileSync(
  join(root, '.well-known/mcp.json'),
  JSON.stringify(
    {
      description: 'Read-only discovery document, not an MCP server or standardized MCP manifest.',
      site: SITE.url,
      resources: {
        index: `${SITE.url}/llms.txt`,
        full: `${SITE.url}/llms-full.txt`,
        data: `${SITE.url}/api/site-data.json`,
      },
      mcpServer: null,
      webMcp: { experimental: true, tool: 'search_site', requiresUserConfirmation: true },
    },
    null,
    2
  ) + '\n'
);
console.log(`agent exports: ${pages.length} indexable pages`);
