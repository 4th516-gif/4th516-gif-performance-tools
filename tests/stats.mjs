// Checks the statistics and flag rules inside public/vald/app.html against reference values, and measures the false-Red rate.
// Run: npm run test:stats
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const html = readFileSync(new URL('../public/vald/app.html', import.meta.url), 'utf8');
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.VALD = API') || /function buildModel\(files/.test(s));
const ctx = { console, Intl, Date, Math }; ctx.window = ctx; vm.createContext(ctx); vm.runInContext(src, ctx);
const V = ctx.VALD; let bad = 0;
const near = (name, got, want, tol) => { const ok = Math.abs(got - want) <= tol; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${got.toFixed ? got.toFixed(4) : got} (want ${want})`); };

// scipy 1.x: t.ppf(.975, df) and 2*t.sf
near('t critical df 29', V.tcrit(29), 2.0452, 5e-4); near('t critical df 45', V.tcrit(45), 2.0141, 5e-4); near('t critical df 200', V.tcrit(200), 1.9719, 5e-4);
near('t test p, t 2.5 df 20', V.tPvalue(2.5, 20), 0.02123, 1e-4);
const h = V.holm([0.01, 0.04, 0.03, NaN]); near('Holm 1', h[0], 0.03, 1e-9); near('Holm 2', h[1], 0.06, 1e-9); near('Holm 3', h[2], 0.06, 1e-9);
// reference: statsmodels AnovaRM for F, numpy for the Greenhouse-Geisser epsilon, scipy for p
const X = [[30.1, 31.0, 32.2, 31.9], [28.4, 28.1, 29.9, 30.4], [35.2, 35.9, 35.1, 37.0], [26.0, 27.2, 27.9, 27.1], [31.5, 31.1, 33.0, 33.8], [29.3, 30.6, 30.2, 31.7]];
const a = V.rmAnovaMatrix(X); console.log('rm-anova', JSON.stringify(a));
near('ANOVA F', a.F, 10.4317, 1e-3); near('ANOVA eps', a.eps, 0.7082, 1e-3); near('ANOVA p', a.p, 0.002843, 1e-5);

// flag rule on athletes with no true change, then with a true drop
let seed = 7; const U = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296, G = () => Math.sqrt(-2 * Math.log(1 - U())) * Math.cos(2 * Math.PI * U());
function red(shift, from, B = 40) { let t = 0; for (let b = 0; b < B; b++) t += redBatch(shift, from, 60); return t / B; }
function redBatch(shift, from, A) {
  const d = i => { const t = new Date(Date.UTC(2026, 0, 5 + 7 * i)); return `${t.getUTCMonth() + 1}/${t.getUTCDate()}/2026`; };
  const fd = ['Name,Test Type,Date,Time,Tags,BW [KG],Jump Height (Imp-Mom) [cm],RSI-modified [m/s]'], nb = ['Name,Date UTC,Time UTC,Test,Tags,L Max Force (N),R Max Force (N),Max Imbalance (%)'];
  for (let k = 0; k < A; k++) for (let i = 0; i < 7; i++) { const s = G(), q = G(), e = b => Math.SQRT1_2 * b + Math.SQRT1_2 * G(), z = i >= from ? shift : 0;
    fd.push(`A${k},CMJ,${d(i)},10:00 AM,POST,80,${(35 * (1 + .04 * (e(s) - z))).toFixed(3)},${(.45 * (1 + .06 * (e(s) - z))).toFixed(4)}`);
    nb.push(`A${k},${d(i)},3:00 PM,ISO Prone,POST,${(300 * (1 + .065 * e(q))).toFixed(2)},${(300 * (1 + .065 * e(q))).toFixed(2)},0`); }
  const M = V.buildModel({ fd: [{ t: fd.join('\n'), name: 'x' }], nb: nb.join('\n') }, {}); let n = 0;
  M.athletes.forEach(x => { if (V.dayRead(M, x, M.dmax).level === 'red') n++; }); return n / M.athletes.length;
}
// Block comparison calculator (Stats Lab): paired t and ANCOVA
const mod = { exports: {} }; vm.runInNewContext(readFileSync(new URL('../public/stats-lab/compare/stats.js', import.meta.url), 'utf8'), { module: mod }); const B = mod.exports;
const F = { pre: [31.2, 28.6, 35.1, 30.4, 33, 27.9, 36.4, 29.8], post: [33.4, 29.9, 37.2, 31, 35.6, 30.3, 37.5, 32.1] }, T = { pre: [30.9, 34.2, 28.1, 32.7, 29.5, 35.8, 31.6, 27.4], post: [31.4, 34, 29.3, 33.5, 29.1, 36.9, 32, 28.2] };
const q = B.paired(F.pre, F.post), c = B.ancova(T, F); near('paired t p', q.p, 0.0001896146, 1e-9); near('paired CI low', q.lo, 1.2192453, 1e-6); near('ANCOVA difference', c.diff, 1.3049662, 1e-6); near('ANCOVA CI high', c.hi, 2.0378268, 1e-6); near('ANCOVA p', c.p, 0.0020195372, 1e-9); near('ANCOVA slopes p', c.pSlope, 0.9303558, 1e-6);
// GPS flags: unchanged athletes should almost never read Red; a doubled session twice in a row should
const gx = { exports: {} }; vm.runInNewContext(readFileSync(new URL('../public/gps/app.html', import.meta.url), 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1], { module: gx, console }); const E = gx.exports;
function gps(k, from) { const ev = []; for (let a = 0; a < 1200; a++) for (let w = 0; w < 8; w++) { const m = w >= from ? k : 1, x = G(), y = .6 * x + .8 * G(); ev.push({ athlete: 'A' + a, date: 20000 + 7 * w, code: 'MD-3', load: NaN, dist: 5000 * (1 + .12 * x) * m, decels: 60 * (1 + .18 * y) * m }); }
  E.addBaselines(ev, {}); E.addLevels(ev, {}); const z = ev.filter(e => e.date === 20049); return z.filter(e => e.level === 'red').length / z.length; }
const g0 = gps(1, 9), g2 = gps(2, 6); console.log(`GPS: Red in unchanged sessions ${(100 * g0).toFixed(1)}%; Red on the second doubled session ${(100 * g2).toFixed(0)}%`);
if (g0 > .015 || g2 < .8) { bad++; console.log('FAIL GPS flag rates'); }
const r0 = red(0, 9), r3 = red(3, 5); console.log(`false Reds, 30 athletes tested weekly: ${(30 * r0).toFixed(2)} a week; Red by the second test after a true 3 x CV drop: ${(100 * r3).toFixed(0)}%`);
if (30 * r0 >= 1.2) { bad++; console.log('FAIL false Reds above target'); } if (r3 < 0.75) { bad++; console.log('FAIL misses real drops'); }
process.exit(bad ? 1 : 0);
