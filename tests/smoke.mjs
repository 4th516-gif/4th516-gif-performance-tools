// Opens every page in public/ in a headless browser and fails on script errors, failed or
// missing requests, or a page without a title or language. Run: npm test
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { readFile, readdir, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = new URL('../public/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
// Private files are not in the public repository (see README), so a clean checkout may lack them.
const PRIVATE = Object.keys(JSON.parse(readFileSync(new URL('../private-files.json', import.meta.url)))).filter(f => !existsSync(new URL('../' + f, import.meta.url))).map(f => f.replace(/^public/, ''));

const server = createServer(async (req, res) => {
  let file = join(ROOT, normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  try { if ((await stat(file)).isDirectory()) file = join(file, 'index.html'); res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }).end(await readFile(file)); }
  catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, r));
const base = `http://localhost:${server.address().port}`;

const pages = [];
async function walk(dir, url) {
  for (const d of await readdir(dir, { withFileTypes: true })) {
    if (d.isDirectory()) await walk(join(dir, d.name), `${url}${d.name}/`);
    else if (d.name === 'index.html') pages.push(url);
  }
}
await walk(ROOT, '/'); pages.sort();

const browser = await chromium.launch();
let failed = 0;
async function check(path) {
  const page = await browser.newPage(), problems = [];
  page.on('pageerror', e => problems.push(`script error: ${e.message}`));
  page.on('response', r => { const u = new URL(r.url()); if (r.status() >= 400 && u.origin === base && !PRIVATE.includes(u.pathname) && u.pathname !== '/favicon.ico') problems.push(`${r.status()}: ${u.pathname}`); });
  await page.route(u => u.origin !== base, r => { const h = new URL(r.request().url()).hostname; if (!/fonts\.(googleapis|gstatic)\.com|open-meteo\.com|hopkinssports\.com/.test(h) && !/^(data|blob):/.test(r.request().url())) problems.push(`outside request: ${h}`); return r.abort(); });
  try {
    await page.goto(base + path, { waitUntil: 'load', timeout: 30000 });
    await page.waitForTimeout(2500); // most tools fetch their app after the page loads
    const m = await page.evaluate(() => ({ title: document.title, lang: document.documentElement.lang, text: document.body.innerText.length }));
    if (!m.title) problems.push('no <title>');
    if (!m.lang) problems.push('no lang on <html>');
    if (m.text < 40) problems.push('page is empty');
  } catch (e) { problems.push(e.message.split('\n')[0]); }
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${path}${problems.length ? '\n     ' + [...new Set(problems)].join('\n     ') : ''}`);
  if (problems.length) failed++;
  await page.close();
}
const queue = pages.slice();
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await check(queue.shift()); }));
await browser.close(); server.close();
if (PRIVATE.length) console.log(`note: ${PRIVATE.length} private files are not in this checkout`);
console.log(`\n${pages.length - failed}/${pages.length} pages passed`);
process.exit(failed ? 1 : 0);
