// Loads every page in public/ in a headless browser and fails on JS errors,
// failed requests, or a page without a title, language or description.
// Run: npm test
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, readdir, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = new URL('../public/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.css': 'text/css', '.svg': 'image/svg+xml' };

const server = createServer(async (req, res) => {
  let p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (p.startsWith('/_vercel/')) { res.writeHead(204).end(); return; } // analytics only exists on Vercel
  let file = join(ROOT, p);
  try { if ((await stat(file)).isDirectory()) file = join(file, 'index.html'); }
  catch { res.writeHead(404).end(); return; }
  try { res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }).end(await readFile(file)); }
  catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, r));
const base = `http://localhost:${server.address().port}`;

const dirs = (await readdir(ROOT, { withFileTypes: true }))
  .filter(d => d.isDirectory() && d.name !== 'vendor').map(d => `/${d.name}/`);
const pages = ['/', ...dirs];

const browser = await chromium.launch();
let failed = 0;
for (const path of pages) {
  const page = await browser.newPage();
  const problems = [];
  page.on('pageerror', e => problems.push(`script error: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
  page.on('requestfailed', r => { if (!/fonts\.(googleapis|gstatic)\.com/.test(r.url())) problems.push(`failed request: ${r.url()}`); });
  const resp = await page.goto(base + path, { waitUntil: 'load' });
  if (!resp || resp.status() !== 200) problems.push(`status ${resp && resp.status()}`);
  const meta = await page.evaluate(() => ({
    title: document.title,
    lang: document.documentElement.lang,
    desc: document.querySelector('meta[name=description]')?.content ?? null,
  }));
  if (!meta.title) problems.push('no <title>');
  if (!meta.lang) problems.push('no lang on <html>');
  if (path !== '/' && !meta.desc) problems.push('no meta description');
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${path}${problems.length ? '\n     ' + problems.join('\n     ') : ''}`);
  failed += problems.length ? 1 : 0;
  await page.close();
}
await browser.close();
server.close();
console.log(`\n${pages.length - failed}/${pages.length} pages passed`);
process.exit(failed ? 1 : 0);
