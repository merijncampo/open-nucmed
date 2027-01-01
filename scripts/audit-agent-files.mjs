/** Structural audit of deployed agent exports, run after npm run build. */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
const root = 'dist/client';
const read = (name) => readFileSync(join(root, name), 'utf8');
for (const file of [
  'AGENTS.md',
  'llms.txt',
  'llms-full.txt',
  'robots.txt',
  'api/site-data.json',
  '.well-known/mcp.json',
  '.nojekyll',
]) {
  if (!existsSync(join(root, file))) throw new Error(`Missing ${file}`);
}
const data = JSON.parse(read('api/site-data.json'));
const discovery = JSON.parse(read('.well-known/mcp.json'));
if (discovery.mcpServer !== null) throw new Error('A static site must not advertise an MCP server');
if (!data.pages?.length || !data.faq?.length) throw new Error('Site-data is missing pages or FAQs');
const sitemapDom = new JSDOM(read('sitemap.xml'), { contentType: 'text/xml' });
const sitemap = Array.from(
  sitemapDom.window.document.querySelectorAll('loc'),
  (el) => el.textContent
);
sitemapDom.window.close();
if (
  data.pages.length !== sitemap.length ||
  new Set(data.pages.map((p) => p.url)).size !== sitemap.length
)
  throw new Error('Page exports do not match sitemap');
for (const page of data.pages) {
  if (!sitemap.includes(page.url)) throw new Error(`Not in sitemap: ${page.url}`);
  const file = page.path === '/' ? 'index.html' : `${page.path}/index.html`;
  const md = page.path === '/' ? 'index.md' : `${page.path}.md`;
  if (!existsSync(join(root, md))) throw new Error(`Missing Markdown ${md}`);
  const dom = new JSDOM(read(file));
  const doc = dom.window.document;
  const atom = doc.querySelector('link[rel="alternate"][type="application/atom+xml"]');
  if (atom?.getAttribute('href') !== `${data.site.url}/updates.xml`)
    throw new Error(`Incorrect feed URL: ${page.path}`);
  const alternate = doc.querySelector('link[rel="alternate"][type="text/markdown"]');
  if (alternate?.getAttribute('href') !== page.markdown)
    throw new Error(`Incorrect Markdown alternate: ${page.path}`);
  const scripts = doc.querySelectorAll('script[type="application/ld+json"]');
  if (!scripts.length) throw new Error(`No JSON-LD: ${page.path}`);
  for (const script of scripts) {
    const schema = JSON.parse(script.textContent || '');
    if (
      schema['@context'] !== 'https://schema.org' ||
      !Array.isArray(schema['@graph']) ||
      !schema['@graph'].length
    )
      throw new Error(`Invalid schema graph: ${page.path}`);
  }
  dom.window.close();
}
for (const crawler of [
  'OAI-SearchBot',
  'ChatGPT-User',
  'Google-Extended',
  'ClaudeBot',
  'PerplexityBot',
]) {
  if (!read('robots.txt').includes(`User-agent: ${crawler}`))
    throw new Error(`Missing crawler ${crawler}`);
}
console.log(
  `Agent audit: ${data.pages.length} pages, JSON-LD, Markdown, sitemap and discovery checked`
);
