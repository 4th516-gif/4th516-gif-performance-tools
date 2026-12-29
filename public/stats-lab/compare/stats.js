/* Block comparison statistics: paired t, Holm, ANCOVA on the baseline. Plain JS, no dependencies.
 * Works in a browser (window.BlockStats) and in Node (module.exports). Checked against statsmodels in tests/stats.mjs. */
(function (root) {
"use strict";
function mean(a) { return a.reduce(function (x, y) { return x + y; }, 0) / a.length; }
function sd(a) { var m = mean(a); return a.length < 2 ? NaN : Math.sqrt(a.reduce(function (s, x) { return s + (x - m) * (x - m); }, 0) / (a.length - 1)); }
function lgam(x) { var g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.001208650973866179, -0.000005395239384953], t = x + 5.5, q = 1.000000000190015; t -= (x + 0.5) * Math.log(t); g.forEach(function (v, i) { q += v / (x + 1 + i); }); return -t + Math.log(2.5066282746310005 * q / x); }
function ibeta(a, b, x) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  function cf(a, b, x) { var c = 1, d = 1 / (1 - (a + b) * x / (a + 1)), h = d; for (var m = 1; m < 400; m++) { var n = m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m)); d = 1 / (1 + n * d); c = 1 + n / c; h *= d * c; n = -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1)); d = 1 / (1 + n * d); c = 1 + n / c; var e = d * c; h *= e; if (Math.abs(e - 1) < 1e-13) break; } return h; }
  var bt = Math.exp(lgam(a + b) - lgam(a) - lgam(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? bt * cf(a, b, x) / a : 1 - bt * cf(b, a, 1 - x) / b;
}
function tP(t, df) { return ibeta(df / 2, 0.5, df / (df + t * t)); }
function tCrit(df) { var lo = 0, hi = 700; for (var i = 0; i < 90; i++) { var m = (lo + hi) / 2; if (tP(m, df) > 0.05) lo = m; else hi = m; } return hi; }
/* one group, pre to post */
function paired(pre, post) {
  var d = post.map(function (v, i) { return v - pre[i]; }), n = d.length, m = mean(d), s = sd(d), se = s / Math.sqrt(n), h = tCrit(n - 1) * se;
  return { n: n, pre: mean(pre), post: mean(post), diff: m, lo: m - h, hi: m + h, t: m / se, p: se > 0 ? tP(m / se, n - 1) : (m ? 0 : 1), dz: m / s };
}
function holm(ps) { var o = ps.map(function (p, i) { return [p, i]; }).sort(function (a, b) { return a[0] - b[0]; }), out = [], mx = 0; o.forEach(function (q, i) { mx = Math.max(mx, Math.min(1, q[0] * (ps.length - i))); out[q[1]] = mx; }); return out; }
/* ANCOVA, two groups: post = common slope x pre + group. diff = B minus A at the same baseline */
function ancova(A, B) {
  function part(g) { var mx = mean(g.pre), my = mean(g.post), xx = 0, xy = 0, yy = 0; g.pre.forEach(function (x, i) { var a = x - mx, b = g.post[i] - my; xx += a * a; xy += a * b; yy += b * b; }); return { n: g.pre.length, mx: mx, my: my, xx: xx, xy: xy, yy: yy }; }
  var a = part(A), b = part(B), xx = a.xx + b.xx, xy = a.xy + b.xy, yy = a.yy + b.yy, df = a.n + b.n - 3;
  if (df < 1 || !(xx > 0)) return null;
  var slope = xy / xx, mse = (yy - xy * xy / xx) / df, dx = b.mx - a.mx, diff = b.my - a.my - slope * dx, se = Math.sqrt(mse * (1 / a.n + 1 / b.n + dx * dx / xx)), h = tCrit(df) * se;
  /* does the baseline matter differently in each group? If so one adjusted difference is misleading */
  var sse2 = a.yy + b.yy - (a.xx > 0 ? a.xy * a.xy / a.xx : 0) - (b.xx > 0 ? b.xy * b.xy / b.xx : 0), df2 = df - 1, F = df2 > 0 && sse2 > 0 ? (mse * df - sse2) / (sse2 / df2) : NaN;
  return { diff: diff, lo: diff - h, hi: diff + h, t: diff / se, df: df, p: tP(diff / se, df), slope: slope, pSlope: F >= 0 ? ibeta(df2 / 2, 0.5, df2 / (df2 + F)) : NaN };
}
var API = { mean: mean, sd: sd, tP: tP, tCrit: tCrit, paired: paired, holm: holm, ancova: ancova };
if (typeof module !== "undefined" && module.exports) module.exports = API; else root.BlockStats = API;
})(typeof window !== "undefined" ? window : this);
