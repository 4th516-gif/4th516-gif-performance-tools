/* ============ v0.3 hub: left menu, overview, visual studio ============ */
const IC = {
  home:"M3 11 12 4l9 7v9H3z",
  team:"M4 20V10M10 20V4M16 20v-7M22 20H2",
  players:"M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M22 19v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8",
  studio:"M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.6 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5c0-4-4-7.4-9-7.4zM7.5 11.5h.01M10 7.5h.01M15 7.5h.01",
  data:"M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  overlap:"M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM15 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12z",
  scatter:"M3 3v18h18M8 15h.01M11 11h.01M15 8h.01M17 13h.01M13 16h.01",
  h2h:"M4 6h16M4 12h16M4 18h16M8 4v4M15 10v4M11 16v4",
  score:"M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18",
  profile:"M12 2v10l7 7M12 12 4.5 19M12 12 2 9.5M12 12l9.5-3",
  spread:"M3 12h18M6 9v6M10 7v10M14 10v4M18 8v8"
};
const ico = (d, cls) => `<svg viewBox="0 0 24 24" class="${cls || "ic"}" aria-hidden="true"><path d="${d}"/></svg>`;
const VZ_TYPES = [
  ["overlap","Overlap","Who sits in the top group for two or three stats at once."],
  ["scatter","Scatter","Two stats against each other. Every player in the cohort is a dot."],
  ["h2h","Head to head","Two or three players side by side on the same stats."],
  ["score","Scorecard","Players by stats, each cell shaded by rank in the cohort."],
  ["profile","Profile","One player's percentile on every chosen stat, as a radial chart."],
  ["spread","Spread","Where one player sits in the cohort on each stat."]
];
const NAVD = [
  {id:"overview", label:"Overview", ic:IC.home},
  {id:"g-team", label:"Team", ic:IC.team, items:[["team","Season trends"],["game","Game read-out"]]},
  {id:"g-players", label:"Players", ic:IC.players, items:[["leaders","Leaders"],["player","Game log & over/under"]]},
  {id:"g-studio", label:"Visual Studio", ic:IC.studio, items:[["studio","Gallery"], ...VZ_TYPES.map(t => ["v-" + t[0], t[1], "New"])]},
  {id:"g-data", label:"Data", ic:IC.data, items:[["data","Data & updates"]]}
];
const TAB_LABEL = Object.fromEntries(NAVD.flatMap(g => g.items ? g.items.map(i => [i[0], [g.label, i[1]]]) : [[g.id, [null, g.label]]]));
let NAVOPEN = {"g-team":true, "g-players":true, "g-studio":true, "g-data":false};
try { Object.assign(NAVOPEN, JSON.parse(localStorage.getItem("ms-nav") || "{}")); } catch (e){}

function buildNav(){
  $("#tree").innerHTML = NAVD.map(g => g.items
    ? `<div class="ms-grp"><button type="button" data-acc="${g.id}" aria-expanded="${!!NAVOPEN[g.id]}" title="${esc(g.label)}">${ico(g.ic)}<span class="lbl">${esc(g.label)}</span><span class="cnt">${g.items.length}</span><svg viewBox="0 0 24 24" class="chev ic" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>
       <div class="ms-sub">${g.items.map(i => `<button type="button" data-tab="${i[0]}"><span>${esc(i[1])}</span>${i[2] ? `<i>${i[2]}</i>` : ""}</button>`).join("")}</div></div>`
    : `<button type="button" class="ms-row" data-tab="${g.id}" title="${esc(g.label)}">${ico(g.ic)}<span class="lbl">${esc(g.label)}</span></button>`).join("");
  try { if (localStorage.getItem("ms-rail") === "1") document.body.classList.add("ms-rail"); } catch (e){}
}
function navState(){
  document.querySelectorAll("#tree [data-tab]").forEach(b => b.dataset.tab === S.tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  const [g, l] = TAB_LABEL[S.tab] || [null, ""], D = S.data;
  $("#crumb").innerHTML = `<span>${esc(D ? D.label + " " + D.season : "")}</span>${g ? `<span class="sep">/</span><span>${esc(g)}</span>` : ""}<span class="sep">/</span><b>${esc(l)}</b>`;
  const studio = S.tab === "studio" || S.tab.startsWith("v-");
  $("#statFld").style.display = ["leaders","player"].includes(S.tab) ? "" : "none";
  $("#sportSel").value = S.sport;
  const ix = S.index.find(x => x.sport === S.sport) || {};
  $("#sportMeta").textContent = D ? `${D.games.length} games · ${ix.players || "–"} players · thru ${D.games.length ? dshort(D.games[D.games.length-1].date) : "–"}` : "";
  document.body.classList.toggle("is-studio", studio);
}

/* ---------- overview ---------- */
function vOverview(){
  const gs = games(), n = gs.length, w = gs.filter(g => g.result === "W").length, l = gs.filter(g => g.result === "L").length, t = n - w - l;
  const pf = E.mean(gs.map(g => g.pf)), pa = E.mean(gs.map(g => g.pa)), u = S.sp.unit || "points", f = v => E.fmt(null, v, true), last = gs[gs.length-1];
  const D = defs(), g = grpCfg(), heads = (g.headline || []).map(k => D.find(d => d.key === k)).filter(Boolean).concat(D.filter(d => d.type === "ratio")).slice(0, 6);
  const by = playerTable(), min = Math.min(S.cfg.defaults.min_games || 3, Math.max(1, Math.floor(n / 2)));
  const top = d => [...by.entries()].filter(([,r]) => r.length >= (d.type === "ratio" ? min : 1)).map(([p, r]) => ({p, v: d.type === "ratio" ? E.agg(d, r.map(x => x.s)) : E.agg(d, r.map(x => x.s)), n:numOf(r[r.length-1])})).filter(o => o.v != null).sort((a,b) => d.lower ? a.v - b.v : b.v - a.v).slice(0, 3);
  return `<div class="ms-h1"><h1>${esc(S.data.label)} · ${S.data.season}</h1><span class="mono">${esc(grpCfg().label)} · ${S.scope === "all" ? "all games" : esc((SCOPES.find(s => s[0] === S.scope) || [,""])[1].toLowerCase())}</span></div>
  <div class="tiles">
    <div class="tile"><div class="k">Record</div><div class="v">${w}–${l}${t ? "–" + t : ""}</div><div class="d">${n} games counted</div></div>
    <div class="tile"><div class="k">${esc(u)} for / game</div><div class="v">${f(pf)}</div><div class="d">${gs.reduce((a,x) => a + x.pf, 0)} total</div></div>
    <div class="tile"><div class="k">${esc(u)} against / game</div><div class="v">${f(pa)}</div><div class="d">${gs.reduce((a,x) => a + x.pa, 0)} total</div></div>
    <div class="tile"><div class="k">Average margin</div><div class="v">${pf - pa > 0 ? "+" : ""}${f(pf - pa)}</div><div class="d">per game</div></div>
    <div class="tile"><div class="k">Players used</div><div class="v">${by.size}</div><div class="d">in ${esc(grpCfg().label.toLowerCase())}</div></div>
  </div>
  <div class="ov-grid">
    <div class="panel"><h3>Form</h3><p class="sub">Each game in order. Tap one for its read-out.</p><div class="form">${gs.map(x => `<span class="${x.result === "W" || x.result === "L" ? x.result : "T"}" data-gamerow="${x.id}" data-tip="${esc(gameTip(x))}" tabindex="0">${x.result}</span>`).join("")}</div>
      ${last ? `<p class="note" style="margin-top:14px">Last: <b style="color:#fff">${last.venue === "home" ? "vs" : "at"} ${esc(last.opponent)}</b> · ${last.result} ${last.pf}–${last.pa} · ${esc(last.date)} · <a href="#" data-gamerow="${last.id}">open read-out</a></p>` : ""}</div>
    ${heads.slice(0, 5).map(d => `<div class="panel"><h3>${esc(d.label)}</h3><p class="sub">${d.type === "ratio" ? "Season rate, " + min + "+ games" : "Season total"}</p><ol class="ldr">${top(d).map((o,i) => `<li data-player="${esc(o.p)}"><span class="rk">${i + 1}</span><span class="nm">${o.n ? "#" + esc(o.n) + " " : ""}${esc(o.p)}</span><span class="vl">${E.fmt(d, o.v, false)}</span></li>`).join("") || "<li>No players yet</li>"}</ol></div>`).join("")}
  </div>
  <div class="panel"><h2>Make a visual</h2><p class="sub">Shareable player graphics built from this sport's box scores. Pick one, set the stats, export a PNG.</p>
    <div class="qcards">${VZ_TYPES.map(t => `<button class="qcard" data-tab="v-${t[0]}">${ico(IC[t[0]], "")}<b>${t[1]}</b><span>${t[2]}</span></button>`).join("")}</div></div>
  <div class="panel"><h2>Every sport</h2><p class="sub">Tap a sport to switch.</p><div class="scroll"><table><thead><tr><th class="l">Sport</th><th>Season</th><th>Games</th><th>Players</th><th class="l">Last game</th><th>Check</th></tr></thead><tbody>
    ${S.index.map(x => `<tr class="click" data-sport="${x.sport}"><td class="l name">${esc(x.label)}</td><td>${x.season}</td><td>${x.games}</td><td>${x.players}</td><td class="l">${esc(x.last_game || "")}</td><td>${x.check.matched}/${x.check.compared}</td></tr>`).join("")}
  </tbody></table></div></div>`;
}

/* ---------- visual studio: state, cohort ---------- */
const THEMES = {
  night:{name:"Night", bg:["#0E1626","#13213A"], ink:"#EEF3FA", muted:"#8FA3BD", grid:"rgba(255,255,255,.09)", dot:"#3A4B66", panel:"rgba(255,255,255,.04)", band:["#002D72","#68ACE5"], on:"#0B1A33", hi:["#68ACE5","#F1C400","#F28C6B"]},
  homewood:{name:"Homewood", bg:["#002D72","#001A45"], ink:"#FFFFFF", muted:"#A9C3E6", grid:"rgba(255,255,255,.12)", dot:"#2E5395", panel:"rgba(255,255,255,.06)", band:["#68ACE5","#F1C400"], on:"#001A45", hi:["#F1C400","#68ACE5","#FF8A8A"]},
  paper:{name:"Paper", bg:["#F4EFE3","#EDE6D6"], ink:"#1D2433", muted:"#6B6456", grid:"rgba(29,36,51,.12)", dot:"#CBC2AE", panel:"rgba(29,36,51,.04)", band:["#002D72","#CF7B2A"], on:"#FFFFFF", hi:["#002D72","#C8102E","#CF7B2A"]},
  turf:{name:"Turf", bg:["#0F1F17","#132A1F"], ink:"#EAF5EE", muted:"#93B3A1", grid:"rgba(255,255,255,.09)", dot:"#2F4A3B", panel:"rgba(255,255,255,.04)", band:["#4CC38A","#F2B36B"], on:"#0F1F17", hi:["#4CC38A","#F2B36B","#68ACE5"]},
  chalk:{name:"Chalk", bg:["#FFFFFF","#F3F5F8"], ink:"#101828", muted:"#667085", grid:"rgba(16,24,40,.09)", dot:"#D0D5DD", panel:"rgba(16,24,40,.03)", band:["#002D72","#68ACE5"], on:"#FFFFFF", hi:["#002D72","#68ACE5","#E8A33D"]},
  dusk:{name:"Dusk", bg:["#1A1030","#2A1446"], ink:"#F5EEFF", muted:"#B6A3D6", grid:"rgba(255,255,255,.09)", dot:"#45306B", panel:"rgba(255,255,255,.05)", band:["#7B4FD6","#F0569B"], on:"#1A1030", hi:["#F0569B","#68ACE5","#F1C400"]}
};
const SWATCH = ["#68ACE5","#002D72","#F1C400","#4CC38A","#F0569B","#F28C6B","#C8102E","#7B4FD6"];
const FORMATS = {portrait:[1080,1350,"Portrait"], square:[1080,1080,"Square"], story:[1080,1920,"Story"], wide:[1600,900,"Wide"]};
S.vz = {theme:"night", fmt:"portrait", mode:"pg", min:null, acc:"", q:0.25, x:null, y:null, ov:[], stats:[], players:[], n:10, title:"", panel:"data"};

function vzDefs(){ return defs().filter(d => d.type !== "max"); }
function vzMin(){ return S.vz.min != null ? S.vz.min : Math.min(S.cfg.defaults.min_games || 3, Math.max(1, Math.floor(games().length / 2))); }
function pctl(v, arr, lower){ if (v == null || !arr.length) return null; let b = 0, e = 0; arr.forEach(x => { if (x < v) b++; else if (x === v) e++; }); const p = (b + e / 2) / arr.length; return lower ? 1 - p : p; }
function vzVal(d, o){ const l = o.rows.map(r => r.s); return S.vz.mode === "tot" ? E.agg(d, l) : E.perGame(d, l); }
function cohort(ds){
  const by = playerTable(), min = vzMin();
  const C = [...by.entries()].filter(([,r]) => r.length >= min).map(([p, rows]) => ({p, rows, gp:rows.length, n:numOf(rows[rows.length-1]), pos:posOf(rows[0]), v:{}, pc:{}, rk:{}}));
  ds.forEach(d => {
    C.forEach(o => o.v[d.key] = vzVal(d, o));
    const vals = C.map(o => o.v[d.key]).filter(v => v != null);
    const sorted = [...vals].sort((a,b) => d.lower ? a - b : b - a);
    C.forEach(o => { const v = o.v[d.key]; o.pc[d.key] = pctl(v, vals, d.lower); o.rk[d.key] = v == null ? null : sorted.indexOf(v) + 1; });
  });
  return C;
}
const lastName = p => { const w = String(p).trim().split(/\s+/); return w.length > 1 ? w.slice(1).join(" ") : w[0]; };
function shortNames(C){ const m = {}, cnt = {}; C.forEach(o => { const l = lastName(o.p); cnt[l] = (cnt[l] || 0) + 1; }); C.forEach(o => { const l = lastName(o.p); m[o.p] = cnt[l] > 1 ? o.p[0] + ". " + l : l; }); return m; }
const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th","st","nd","rd"][n % 10] || "th");
const vfmt = (d, v) => E.fmt(d, v, S.vz.mode === "pg" && d.type !== "ratio");
const xesc = s => esc(s);
function pickStats(ds, want, n){ const ok = want.filter(k => ds.some(d => d.key === k)); if (ok.length) return ok.map(k => ds.find(d => d.key === k)); const g = grpCfg(), h = (g.headline || []).map(k => ds.find(d => d.key === k)).filter(Boolean); return [...new Set([...h, ...ds.filter(d => d.type === "ratio"), ...ds])].slice(0, n); }
function theme(){ const T = Object.assign({}, THEMES[S.vz.theme] || THEMES.night); T.hi = [...T.hi]; if (S.vz.acc) T.hi[0] = S.vz.acc; return T; }
function wrapText(s, max){ const w = String(s).split(" "), out = [""]; w.forEach(x => { if ((out[out.length-1] + " " + x).trim().length > max && out[out.length-1]) out.push(x); else out[out.length-1] = (out[out.length-1] + " " + x).trim(); });
  if (out.length > 1 && out[out.length-1].length < 9){ const prev = out[out.length-2].split(" "); if (prev.length > 2){ out[out.length-1] = prev.pop() + " " + out[out.length-1]; out[out.length-2] = prev.join(" "); } }   // no one-word last line
  return out; }
function fitText(s, max){ s = String(s); return s.length > max ? s.slice(0, max - 1) + "…" : s; }
const FONT = `'Source Sans 3','Segoe UI',system-ui,-apple-system,sans-serif`, MONO = `'JetBrains Mono',ui-monospace,Menlo,monospace`;
function T_(x, y, s, o = {}){ return `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" fill="${o.fill || "currentColor"}" font-family="${o.mono ? MONO : FONT}" font-size="${o.size || 22}" font-weight="${o.w || 400}"${o.anchor ? ` text-anchor="${o.anchor}"` : ""}${o.ls ? ` letter-spacing="${o.ls}"` : ""}${o.op ? ` opacity="${o.op}"` : ""}${o.base ? ` dominant-baseline="${o.base}"` : ""}>${xesc(s)}</text>`; }

/* ---------- card frame ---------- */
let UID = 0;
function card(type, fmtKey, build){
  const [W, H] = FORMATS[fmtKey], T = theme(), id = "vz" + (++UID), pad = W > 1400 ? 56 : 64, wide = W > H;
  const ds = vzDefs(), g = grpCfg(), C0 = null;
  const r = build(T, id);                       // {title, kicker, legend[], body:(box)=>svg, note}
  const title = S.vz.title && type === S.tab.slice(2) ? S.vz.title : r.title;
  const tl = wrapText(title, wide ? 48 : 34).slice(0, 3), ts = wide ? 46 : 54, lh = ts * 1.12;
  let y = pad + 18;
  let s = `<svg class="vz" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${xesc(title)}" style="color:${T.ink}">
  <defs><linearGradient id="${id}bg" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${T.bg[0]}"/><stop offset="1" stop-color="${T.bg[1]}"/></linearGradient>
  <linearGradient id="${id}band" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.band[0]}"/><stop offset="1" stop-color="${T.band[1]}"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#${id}bg)"/><rect width="${W}" height="10" fill="url(#${id}band)"/>`;
  s += T_(pad, y + 8, (r.kicker || type).toUpperCase() + "  ·  " + S.data.label.toUpperCase() + " " + S.data.season, {mono:1, size:17, fill:T.muted, ls:2});
  s += T_(W - pad, y + 8, "JHU SPORT SCIENCE", {mono:1, size:17, fill:T.muted, ls:2, anchor:"end"});
  y += 34;
  tl.forEach(line => { y += lh; s += T_(pad, y, line, {size:ts, w:700, fill:T.ink}); });
  y += 40;
  const sc = S.scope === "all" ? "All games" : (SCOPES.find(x => x[0] === S.scope) || [,""])[1];
  s += T_(pad, y, [g.label + (S.pos ? " · " + S.pos : ""), sc + " (" + games().length + ")", (S.vz.mode === "tot" ? "Season totals" : "Per game") + " · min " + vzMin() + " GP"].join("  ·  "), {size:23, fill:T.muted});
  y += 18;
  if (r.legend && r.legend.length){ y += 30; let x = pad; r.legend.forEach(([c, t]) => { s += `<circle cx="${x + 9}" cy="${y - 8}" r="9" fill="${c}"/>` + T_(x + 26, y, t, {size:22, w:600, fill:T.ink}); x += 46 + t.length * 11.5; }); y += 10; }
  const foot = H - pad + 6, box = {x:pad, y:y + 26, w:W - pad * 2, h:foot - 44 - (y + 26)};
  s += r.body(box);
  s += `<line x1="${pad}" x2="${W - pad}" y1="${foot - 26}" y2="${foot - 26}" stroke="${T.grid}"/>`;
  s += T_(pad, foot, r.note || "Source: hopkinssports.com box scores", {size:17, fill:T.muted});
  s += T_(W - pad, foot, "Updated " + (S.data.pulled_at || "").slice(0, 10), {size:17, fill:T.muted, anchor:"end", mono:1});
  return {svg:s + `</svg>`, title};
}
function emptyBody(T, msg){ const n = playerTable().size, other = S.sp.groups.filter(g => !g.roster && g.id !== S.grp && S.data.rows.some(r => r.grp === g.id)).map(g => g.label);
  return box => T_(box.x + box.w / 2, box.y + box.h / 2 - 20, msg, {size:28, fill:T.muted, anchor:"middle"}) + T_(box.x + box.w / 2, box.y + box.h / 2 + 22, n + " player" + (n === 1 ? "" : "s") + " in " + grpCfg().label.toLowerCase() + (other.length ? ". Try " + other.slice(0, 3).join(", ") + " or fewer minimum games." : ". Try fewer minimum games."), {size:20, fill:T.muted, anchor:"middle"}); }

/* ---------- 1. overlap ---------- */
function bOverlap(T, id){
  const ds = vzDefs(), q = S.vz.q, keys = (S.vz.ov.length ? S.vz.ov : pickStats(ds, [], 3).map(d => d.key)).filter(k => k && ds.some(d => d.key === k)).slice(0, 3);
  const sel = keys.map(k => ds.find(d => d.key === k)), C = cohort(sel), nm = shortNames(C), qn = q === 0.25 ? "top quarter" : q === 0.1 ? "top 10%" : q === 0.33 ? "top third" : "top half";
  if (sel.length < 2 || !C.length) return {title:"Pick two or three stats", body:emptyBody(T, "Not enough players or stats for this view")};
  const inSet = (o, d) => o.pc[d.key] != null && o.pc[d.key] >= 1 - q;
  const k3 = sel.length === 3, mem = o => sel.map(d => inSet(o, d) ? 1 : 0).join("");
  const groups = {}; C.forEach(o => { const m = mem(o); (groups[m] = groups[m] || []).push(o); });
  const all = groups[k3 ? "111" : "11"] || [];
  const title = all.length === 0 ? `No one is ${qn} for all ${sel.length}.` : all.length === 1 ? `Only ${all[0].p} is ${qn} for all ${sel.length}.` : `${all.length} players are ${qn} for all ${sel.length}.`;
  return {kicker:"Overlap", title, note:`${qn[0].toUpperCase() + qn.slice(1)} = at or above the ${Math.round((1 - q) * 100)}th percentile of ${C.length} players`, body:box => {
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2 + (k3 ? box.h * 0.01 : 0);
    const R = k3 ? Math.min(box.w * 0.29, box.h * 0.26) : Math.min(box.w * 0.3, box.h * 0.38);
    const P = k3 ? [[cx - R * 0.58, cy - R * 0.36], [cx + R * 0.58, cy - R * 0.36], [cx, cy + R * 0.62]] : [[cx - R * 0.6, cy], [cx + R * 0.6, cy]];
    let s = `<defs>${P.map((p,i) => `<clipPath id="${id}c${i}"><circle cx="${p[0]}" cy="${p[1]}" r="${R}"/></clipPath>`).join("")}</defs>`;
    P.forEach(p => s += `<circle cx="${p[0]}" cy="${p[1]}" r="${R}" fill="${T.hi[0]}" fill-opacity=".07" stroke="${T.ink}" stroke-opacity=".35" stroke-width="2"/>`);
    const last = P[P.length - 1];
    s += (k3 ? `<g clip-path="url(#${id}c0)"><g clip-path="url(#${id}c1)"><circle cx="${last[0]}" cy="${last[1]}" r="${R}" fill="${T.hi[0]}"/></g></g>` : `<g clip-path="url(#${id}c0)"><circle cx="${last[0]}" cy="${last[1]}" r="${R}" fill="${T.hi[0]}"/></g>`);
    // circle labels
    const lab = (i, x, y, anchor) => T_(x, y, sel[i].label, {size:25, w:700, fill:T.ink, anchor}) + T_(x, y + 26, (groups && C.filter(o => inSet(o, sel[i])).length) + " players", {size:19, fill:T.muted, anchor});
    if (k3){ s += lab(0, P[0][0] - R * 0.55, P[0][1] - R - 30, "middle") + lab(1, P[1][0] + R * 0.55, P[1][1] - R - 30, "middle") + lab(2, P[2][0], P[2][1] + R + 40, "middle"); }
    else { s += lab(0, P[0][0] - R * 0.3, P[0][1] - R - 30, "middle") + lab(1, P[1][0] + R * 0.3, P[1][1] - R - 30, "middle"); }
    // region anchors
    const mean = a => [a.reduce((t,p) => t + p[0], 0) / a.length, a.reduce((t,p) => t + p[1], 0) / a.length];
    const anchor = m => { const ins = P.filter((_,i) => m[i] === "1"), out = P.filter((_,i) => m[i] === "0"); let [x, y] = mean(ins); if (out.length){ const [ox, oy] = mean(out), dx = x - ox, dy = y - oy, L = Math.hypot(dx, dy) || 1, push = ins.length === 1 ? R * (k3 ? 0.42 : 0.5) : R * 0.28; x += dx / L * push; y += dy / L * push; } return [x, y]; };
    const chips = (list, m, center) => {
      if (!list || !list.length) return "";
      const [ax, ay] = anchor(m), cols = center ? 1 : list.length > 4 ? 2 : 1, cap = center ? 4 : cols * 4, show = list.slice().sort((a,b) => sel.reduce((t,d) => t + (b.pc[d.key] || 0) - (a.pc[d.key] || 0), 0)).slice(0, cap), rows = Math.ceil(show.length / cols) + (list.length > cap ? 1 : 0);
      const cw = 150, lh = center ? 29 : 28; let out = "";
      show.forEach((o, i) => { const c = i % cols, r = Math.floor(i / cols), x = ax + (c - (cols - 1) / 2) * cw, y = ay + (r - (rows - 1) / 2) * lh; out += T_(x, y + 7, (o.n ? "#" + o.n + " " : "") + fitText(nm[o.p], 16), {size:center ? 21 : 19, w:center ? 700 : 600, fill:center ? T.on : T.ink, anchor:"middle"}); });
      if (list.length > cap) out += T_(ax, ay + ((rows - 1) / 2) * lh + 7, "+" + (list.length - cap) + " more", {size:18, fill:center ? T.on : T.muted, anchor:"middle"});
      return out;
    };
    Object.keys(groups).forEach(m => { if (/^0+$/.test(m)) return; s += chips(groups[m], m, m === (k3 ? "111" : "11")); });
    const none = (groups[k3 ? "000" : "00"] || []).length;
    s += T_(box.x + box.w, box.y + box.h, none + " of " + C.length + " players in none", {size:19, fill:T.muted, anchor:"end"});
    return s;
  }};
}

/* ---------- 2. scatter ---------- */
function bScatter(T, id){
  const ds = vzDefs(), base = pickStats(ds, [], 4), dx = ds.find(d => d.key === S.vz.x) || base[0], dy = ds.find(d => d.key === S.vz.y) || base[1] || base[0];
  const C = cohort([dx, dy]).filter(o => o.v[dx.key] != null && o.v[dy.key] != null), nm = shortNames(C);
  if (C.length < 3) return {title:"Not enough players", body:emptyBody(T, "Need three or more players with both stats")};
  const lx = [...C].sort((a,b) => a.rk[dx.key] - b.rk[dx.key])[0], ly = [...C].sort((a,b) => a.rk[dy.key] - b.rk[dy.key])[0];
  const title = lx.p === ly.p ? `${lx.p} leads in ${dx.label.toLowerCase()} and ${dy.label.toLowerCase()}.` : `${lastName(lx.p)} leads in ${dx.label.toLowerCase()}. ${lastName(ly.p)} leads in ${dy.label.toLowerCase()}.`;
  const picked = S.vz.players.filter(p => C.some(o => o.p === p)), hl = new Set(picked.length ? picked : [...C].sort((a,b) => (b.pc[dx.key] + b.pc[dy.key]) - (a.pc[dx.key] + a.pc[dy.key])).slice(0, 6).map(o => o.p));
  return {kicker:"Scatter", title, legend:picked.length ? picked.slice(0, 3).map((p,i) => [T.hi[i] || T.hi[0], nm[p]]) : null, body:box => {
    const L = 78, B = 64, px = box.x + L, py = box.y + 10, pw = box.w - L - 16, ph = box.h - B - 10;
    const xs = C.map(o => o.v[dx.key]), ys = C.map(o => o.v[dy.key]), ax = axis(Math.min(0, ...xs), Math.max(...xs)), ay = axis(Math.min(0, ...ys), Math.max(...ys));
    const X = v => px + (v - ax.lo) / (ax.hi - ax.lo) * pw, Y = v => py + ph - (v - ay.lo) / (ay.hi - ay.lo) * ph;
    let s = "";
    ax.t.forEach(t => s += `<line x1="${X(t)}" x2="${X(t)}" y1="${py}" y2="${py + ph}" stroke="${T.grid}"/>` + T_(X(t), py + ph + 30, vfmt(dx, t), {size:18, fill:T.muted, anchor:"middle"}));
    ay.t.forEach(t => s += `<line x1="${px}" x2="${px + pw}" y1="${Y(t)}" y2="${Y(t)}" stroke="${T.grid}"/>` + T_(px - 12, Y(t) + 6, vfmt(dy, t), {size:18, fill:T.muted, anchor:"end"}));
    const mx = E.median(xs), my = E.median(ys);
    s += `<line x1="${X(mx)}" x2="${X(mx)}" y1="${py}" y2="${py + ph}" stroke="${T.ink}" stroke-opacity=".35" stroke-dasharray="6 6"/><line x1="${px}" x2="${px + pw}" y1="${Y(my)}" y2="${Y(my)}" stroke="${T.ink}" stroke-opacity=".35" stroke-dasharray="6 6"/>`;
    s += T_(px + pw, py - 8, "↗ " + (dx.lower ? "Low " : "High ") + fitText(dx.label.toLowerCase(), 22) + ", " + (dy.lower ? "low " : "high ") + fitText(dy.label.toLowerCase(), 22), {size:18, fill:T.muted, anchor:"end", op:.9});
    s += T_(px + pw / 2, py + ph + 60, dx.label + (S.vz.mode === "pg" && dx.type !== "ratio" ? " per game" : ""), {size:21, w:600, fill:T.ink, anchor:"middle"});
    s += `<text transform="translate(${box.x + 16},${py + ph / 2}) rotate(-90)" fill="${T.ink}" font-family="${FONT}" font-size="21" font-weight="600" text-anchor="middle">${xesc(dy.label + (S.vz.mode === "pg" && dy.type !== "ratio" ? " per game" : ""))}</text>`;
    C.filter(o => !hl.has(o.p)).forEach(o => s += `<circle cx="${X(o.v[dx.key])}" cy="${Y(o.v[dy.key])}" r="9" fill="${T.dot}" stroke="${T.bg[0]}" stroke-width="2"/>`);
    const used = [];
    [...hl].forEach((p, i) => { const o = C.find(c => c.p === p), x = X(o.v[dx.key]), y = Y(o.v[dy.key]), col = picked.length ? (T.hi[i] || T.hi[0]) : T.hi[0];
      s += `<circle cx="${x}" cy="${y}" r="14" fill="${col}" stroke="${T.bg[0]}" stroke-width="3"/>`;
      let ly2 = y - 20; while (used.some(u => Math.abs(u[0] - x) < 170 && Math.abs(u[1] - ly2) < 26)) ly2 -= 26; used.push([x, ly2]);
      const right = x < px + pw - 190; s += T_(right ? x + 20 : x - 20, ly2 + 6, nm[o.p], {size:21, w:700, fill:T.ink, anchor:right ? "start" : "end"}); });
    return s;
  }};
}

/* ---------- 3. head to head (ladder) ---------- */
function bH2H(T, id){
  const ds = vzDefs(), sel = pickStats(ds, S.vz.stats, 7), C = cohort(sel), nm = shortNames(C);
  let P = S.vz.players.filter(p => C.some(o => o.p === p)).slice(0, 3);
  if (P.length < 2) P = [...C].sort((a,b) => (a.rk[sel[0].key] || 99) - (b.rk[sel[0].key] || 99)).slice(0, 2).map(o => o.p);
  if (P.length < 2) return {title:"Pick two players", body:emptyBody(T, "Need two players with enough games")};
  const O = P.map(p => C.find(o => o.p === p)), wins = O.map(() => 0);
  sel.forEach(d => { const v = O.map(o => o.v[d.key]); if (v.some(x => x == null)) return; const best = d.lower ? Math.min(...v) : Math.max(...v); if (v.filter(x => x === best).length === 1) wins[v.indexOf(best)]++; });
  const order = O.map((o,i) => [o, wins[i]]).sort((a,b) => b[1] - a[1]);
  const title = O.length === 2 ? (wins[0] === wins[1] ? `${lastName(O[0].p)} and ${lastName(O[1].p)} split ${wins[0]}–${wins[1]}.` : `${lastName(order[0][0].p)} leads ${lastName(order[1][0].p)} on ${order[0][1]} of ${sel.length}.`) : `${lastName(order[0][0].p)} leads on ${order[0][1]} of ${sel.length}, ${lastName(order[1][0].p)} on ${order[1][1]}, ${lastName(order[2][0].p)} on ${order[2][1]}.`;
  return {kicker:"Head to head", title, legend:O.map((o,i) => [T.hi[i], (o.n ? "#" + o.n + " " : "") + nm[o.p]]), note:"Grey dots: the other " + (C.length - O.length) + " players in the cohort", body:box => {
    const rh = box.h / sel.length, x0 = box.x + 10, x1 = box.x + box.w - 10; let s = "";
    sel.forEach((d, i) => {
      const y = box.y + rh * i + rh * 0.58, vals = C.map(o => o.v[d.key]).filter(v => v != null), lo = Math.min(...vals), hi = Math.max(...vals), sp = hi - lo || 1;
      const X = v => d.lower ? x1 - (v - lo) / sp * (x1 - x0) : x0 + (v - lo) / sp * (x1 - x0);
      s += T_(x0, y - Math.min(30, rh * 0.32), d.label, {size:22, w:700, fill:T.ink});
      let vx = x1; [...O].reverse().forEach((o, jj) => { const j = O.length - 1 - jj, t = vfmt(d, o.v[d.key]); s += T_(vx, y - Math.min(30, rh * 0.32), t, {size:21, w:700, fill:T.hi[j], anchor:"end", mono:1}); vx -= t.length * 13 + 26; });
      s += `<line x1="${x0}" x2="${x1}" y1="${y}" y2="${y}" stroke="${T.grid}" stroke-width="10" stroke-linecap="round"/>`;
      C.forEach(o => { if (o.v[d.key] != null && !P.includes(o.p)) s += `<circle cx="${X(o.v[d.key])}" cy="${y}" r="6" fill="${T.dot}"/>`; });
      const xs = O.map(o => o.v[d.key] == null ? null : X(o.v[d.key])), ok = xs.filter(x => x != null);
      if (ok.length > 1) s += `<line x1="${Math.min(...ok)}" x2="${Math.max(...ok)}" y1="${y}" y2="${y}" stroke="${T.hi[0]}" stroke-opacity=".45" stroke-width="10" stroke-linecap="round"/>`;
      O.forEach((o, j) => { if (xs[j] != null) s += `<circle cx="${xs[j]}" cy="${y}" r="${15 - j}" fill="${T.hi[j]}" stroke="${T.bg[0]}" stroke-width="3"/>`; });
      s += T_(x0, y + 30, d.lower ? "lower is better →" : "", {size:15, fill:T.muted, op:.8});
    });
    return s;
  }};
}

/* ---------- 4. scorecard ---------- */
function mix(a, b, t){ const h = c => c.length === 4 ? c.slice(1).split("").map(x => parseInt(x + x, 16)) : [1,3,5].map(i => parseInt(c.slice(i, i + 2), 16)); if (!/^#/.test(a)) a = "#808080"; const A = h(a), B = h(b); return "rgb(" + A.map((x,i) => Math.round(x + (B[i] - x) * t)).join(",") + ")"; }
function bScore(T, id){
  const ds = vzDefs(), sel = pickStats(ds, S.vz.stats, 7).slice(0, 8), C = cohort(sel), nm = shortNames(C);
  if (!C.length) return {title:"No players", body:emptyBody(T, "No players with enough games")};
  const picked = S.vz.players.filter(p => C.some(o => o.p === p));
  const rows = (picked.length ? picked.map(p => C.find(o => o.p === p)) : [...C].sort((a,b) => sel.reduce((t,d) => t + (b.pc[d.key] || 0) - (a.pc[d.key] || 0), 0))).slice(0, S.vz.n);
  const title = `${["Zero","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve","Thirteen","Fourteen","Fifteen","Sixteen"][rows.length] || rows.length} ${grpCfg().label.toLowerCase()}, ${["","one","two","three","four","five","six","seven","eight"][sel.length]} measures.`;
  return {kicker:"Scorecard", title, note:"Shade = percentile among " + C.length + " players · sorted by average percentile", body:box => {
    const nameW = Math.min(300, box.w * 0.3), cw = (box.w - nameW) / sel.length, hh = 54, rh = Math.min(76, (box.h - hh) / rows.length); let s = "";
    sel.forEach((d, j) => { const x = box.x + nameW + cw * j + cw / 2; s += T_(x, box.y + 22, d.key, {size:20, w:700, fill:T.ink, anchor:"middle", mono:1}) + T_(x, box.y + 44, fitText(d.label, Math.max(6, Math.floor(cw / 10))), {size:14, fill:T.muted, anchor:"middle"}); });
    const base = /^#/.test(T.bg[0]) ? T.bg[0] : "#888888";
    rows.forEach((o, i) => { const y = box.y + hh + rh * i;
      s += T_(box.x, y + rh / 2 + 7, (o.n ? "#" + o.n + "  " : "") + fitText(nm[o.p], 16), {size:Math.min(24, rh * 0.36), w:600, fill:T.ink});
      sel.forEach((d, j) => { const p = o.pc[d.key], x = box.x + nameW + cw * j; const fill = p == null ? T.panel : mix(base, T.hi[0], 0.08 + p * 0.92);
        s += `<rect x="${x + 3}" y="${y + 3}" width="${cw - 6}" height="${rh - 6}" rx="6" fill="${fill}"/>` + T_(x + cw / 2, y + rh / 2 + 7, vfmt(d, o.v[d.key]), {size:Math.min(23, rh * 0.34), w:600, fill:p != null && p > 0.62 ? T.on : T.ink, anchor:"middle"}); }); });
    return s;
  }};
}

/* ---------- 5. profile (radial) ---------- */
function focusPlayer(C, sel){ const p = S.vz.players.find(p => C.some(o => o.p === p)); return p ? C.find(o => o.p === p) : [...C].sort((a,b) => sel.reduce((t,d) => t + (b.pc[d.key] || 0) - (a.pc[d.key] || 0), 0))[0]; }
function bProfile(T, id){
  const ds = vzDefs(), sel = pickStats(ds, S.vz.stats, 8), C = cohort(sel), o = C.length ? focusPlayer(C, sel) : null;
  if (!o) return {title:"Pick a player", body:emptyBody(T, "No players with enough games")};
  const tq = sel.filter(d => o.pc[d.key] != null && o.pc[d.key] >= 0.75), best = [...sel].filter(d => o.rk[d.key]).sort((a,b) => o.rk[a.key] - o.rk[b.key])[0];
  const title = `${lastName(o.p)} is top quarter for ${tq.length} of ${sel.length}.` + (best ? ` Best: ${best.label.toLowerCase()}, ${ord(o.rk[best.key])}.` : "");
  return {kicker:"Profile", title, legend:[[T.hi[0], (o.n ? "#" + o.n + " " : "") + o.p + (o.pos ? " · " + o.pos : "") + " · " + o.gp + " GP"]], note:"Slice length = percentile among " + C.length + " players · rings at 25 / 50 / 75", body:box => {
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2, R = Math.min(box.w, box.h) / 2 - 90, r0 = R * 0.16, n = sel.length, gap = 0.035;
    const pt = (r, a) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
    const wedge = (r, a0, a1) => { const [x0,y0] = pt(r0, a0), [x1,y1] = pt(r, a0), [x2,y2] = pt(r, a1), [x3,y3] = pt(r0, a1), lg = a1 - a0 > Math.PI ? 1 : 0; return `M${x0},${y0}L${x1},${y1}A${r},${r} 0 ${lg} 1 ${x2},${y2}L${x3},${y3}A${r0},${r0} 0 ${lg} 0 ${x0},${y0}Z`; };
    let s = "";
    sel.forEach((d, i) => { const a0 = i / n * 2 * Math.PI + gap, a1 = (i + 1) / n * 2 * Math.PI - gap, p = o.pc[d.key] || 0, r = r0 + (R - r0) * Math.max(0.03, p);
      s += `<path d="${wedge(R, a0, a1)}" fill="${T.dot}" fill-opacity=".35"/>`;
      s += `<path d="${wedge(r, a0, a1)}" fill="${T.hi[0]}" fill-opacity="${0.45 + p * 0.55}"/>`;
      const am = (a0 + a1) / 2, [tx, ty] = pt(Math.max(r0 + 34, r - 28), am);
      s += T_(tx, ty + 8, Math.round(p * 100), {size:24, w:700, fill:p > 0.3 ? T.on : T.ink, anchor:"middle"});
      const [lx, ly] = pt(R + 26, am), anc = Math.abs(Math.sin(am)) < 0.2 ? "middle" : Math.sin(am) > 0 ? "start" : "end", dy = Math.cos(am) > 0.5 ? -8 : Math.cos(am) < -0.5 ? 22 : 6;
      s += T_(lx, ly + dy, fitText(d.label, 22), {size:20, w:600, fill:T.ink, anchor:anc}) + T_(lx, ly + dy + 22, vfmt(d, o.v[d.key]) + (o.rk[d.key] ? " · " + ord(o.rk[d.key]) : ""), {size:17, fill:T.muted, anchor:anc, mono:1});
    });
    [0.25, 0.5, 0.75].forEach(f => s += `<circle cx="${cx}" cy="${cy}" r="${r0 + (R - r0) * f}" fill="none" stroke="${T.ink}" stroke-opacity=".18" stroke-dasharray="4 7"/>`);
    s += `<circle cx="${cx}" cy="${cy}" r="${r0 - 6}" fill="${T.hi[0]}"/>` + T_(cx, cy + 12, o.n ? "#" + o.n : o.p.split(" ").map(w => w[0]).join(""), {size:r0 * 0.55, w:800, fill:T.on, anchor:"middle"});
    return s;
  }};
}

/* ---------- 6. spread ---------- */
function bSpread(T, id){
  const ds = vzDefs(), sel = pickStats(ds, S.vz.stats, 7), C = cohort(sel), o = C.length ? focusPlayer(C, sel) : null;
  if (!o) return {title:"Pick a player", body:emptyBody(T, "No players with enough games")};
  const firsts = sel.filter(d => o.rk[d.key] === 1), tq = sel.filter(d => o.pc[d.key] != null && o.pc[d.key] >= 0.75);
  const title = `${lastName(o.p)} is ` + (firsts.length ? `first for ${firsts.slice(0, 2).map(d => d.label.toLowerCase()).join(" and ")}, and ` : "") + `top quarter for ${tq.length} of ${sel.length}.`;
  return {kicker:"Spread", title, legend:[[T.hi[0], (o.n ? "#" + o.n + " " : "") + o.p], [T.dot, "Rest of cohort (" + (C.length - 1) + ")"]], note:"Each row runs worst to best · tick = cohort median", body:box => {
    const rh = box.h / sel.length, x0 = box.x + 6, x1 = box.x + box.w - 170; let s = "";
    sel.forEach((d, i) => {
      const yc = box.y + rh * i + rh * 0.6, vals = C.map(c => c.v[d.key]).filter(v => v != null), lo = Math.min(...vals), hi = Math.max(...vals), sp = hi - lo || 1;
      const X = v => d.lower ? x1 - (v - lo) / sp * (x1 - x0) : x0 + (v - lo) / sp * (x1 - x0), amp = Math.min(22, rh * 0.22);
      s += T_(x0, yc - amp - 18, d.label, {size:21, w:700, fill:T.ink});
      s += `<rect x="${x0}" y="${yc - amp - 6}" width="${x1 - x0}" height="${amp * 2 + 12}" rx="${amp + 6}" fill="${T.panel}"/>`;
      const md = E.median(vals); s += `<line x1="${X(md)}" x2="${X(md)}" y1="${yc - amp - 6}" y2="${yc + amp + 6}" stroke="${T.ink}" stroke-opacity=".4" stroke-width="2"/>`;
      C.forEach((c, k) => { const v = c.v[d.key]; if (v == null || c.p === o.p) return; const j = ((k * 7919 + i * 104729) % 1000) / 1000 * 2 - 1; s += `<circle cx="${X(v)}" cy="${yc + j * amp}" r="6.5" fill="${T.dot}"/>`; });
      if (o.v[d.key] != null) s += `<circle cx="${X(o.v[d.key])}" cy="${yc}" r="15" fill="${T.hi[0]}" stroke="${T.bg[0]}" stroke-width="3"/>`;
      s += T_(box.x + box.w, yc - 4, vfmt(d, o.v[d.key]), {size:26, w:700, fill:T.ink, anchor:"end"}) + T_(box.x + box.w, yc + 22, o.rk[d.key] ? ord(o.rk[d.key]) + " of " + vals.length : "–", {size:17, fill:T.muted, anchor:"end", mono:1});
    });
    return s;
  }};
}
const BUILD = {overlap:bOverlap, scatter:bScatter, h2h:bH2H, score:bScore, profile:bProfile, spread:bSpread};

/* ---------- studio views ---------- */
function vStudio(){
  const keep = S.vz.title; S.vz.title = "";
  const out = `<div class="ms-h1"><h1>Make a picture from the data</h1><span class="mono">${esc(S.data.label)} · ${esc(grpCfg().label)}</span></div>
  <p class="sub" style="max-width:760px">Six graphic types built from the posted box scores for this sport. Each one uses the stat table, position and games filters above. Open one to pick stats and players, change the theme and shape, then download a PNG or copy a link that reopens it.</p>
  <div class="vz-gal">${VZ_TYPES.map(([k, l, d]) => { let svg = ""; try { svg = card(k, "square", (T, id) => BUILD[k](T, id)).svg; } catch (e){ svg = ""; } return `<button class="vz-card" data-tab="v-${k}"><div class="th">${svg}</div><div class="tx"><b>${l}</b><span>${d}</span><br><em>Open ${l.toLowerCase()} →</em></div></button>`; }).join("")}</div>`;
  S.vz.title = keep; return out;
}
function optStats(ds, cur, none){ return (none ? `<option value="">None</option>` : "") + ds.map(d => `<option value="${esc(d.key)}" ${d.key === cur ? "selected" : ""}>${esc(d.label)}${d.lower ? " ↓" : ""}</option>`).join(""); }
function optPlayers(C, cur, auto){ return (auto ? `<option value="">${auto}</option>` : "") + [...C].sort((a,b) => lastName(a.p).localeCompare(lastName(b.p))).map(o => `<option value="${esc(o.p)}" ${o.p === cur ? "selected" : ""}>${esc(lastName(o.p) + ", " + o.p.split(" ")[0])}${o.n ? " #" + esc(o.n) : ""} · ${o.gp} GP</option>`).join(""); }
function vzControls(type){
  const ds = vzDefs(), C = cohort([]), v = S.vz, sec = (k, html, right) => `<div class="vz-sec"><div class="k"><span>${k}</span>${right || ""}</div>${html}</div>`;
  let h = "";
  if (type === "overlap"){ const cur = v.ov.length ? v.ov : pickStats(ds, [], 3).map(d => d.key);
    h += sec("Circle A", `<select id="vz-ov0">${optStats(ds, cur[0])}</select>`) + sec("Circle B", `<select id="vz-ov1">${optStats(ds, cur[1])}</select>`) + sec("Circle C", `<select id="vz-ov2">${optStats(ds, cur[2] || "", true)}</select>`);
    h += sec("Counts as in the circle", `<div class="pills">${[[0.1,"Top 10%"],[0.25,"Top 25%"],[0.33,"Top third"],[0.5,"Top half"]].map(([q,l]) => `<button class="pill" data-vq="${q}" aria-pressed="${v.q === q}">${l}</button>`).join("")}</div>`);
  }
  if (type === "scatter"){ const b = pickStats(ds, [], 4);
    h += sec("Across (x)", `<select id="vz-x">${optStats(ds, v.x || b[0].key)}</select>`) + sec("Up (y)", `<select id="vz-y">${optStats(ds, v.y || (b[1] || b[0]).key)}</select>`);
    h += sec("Highlight", [0,1,2].map(i => `<select id="vz-p${i}" style="margin-bottom:6px">${optPlayers(C, v.players[i] || "", i === 0 ? "Auto: top six overall" : "None")}</select>`).join(""));
  }
  if (type === "h2h"){ h += sec("Players", [0,1,2].map(i => `<select id="vz-p${i}" style="margin-bottom:6px">${optPlayers(C, v.players[i] || "", i < 2 ? "Auto" : "None (two players)")}</select>`).join("")); }
  if (type === "profile" || type === "spread"){ h += sec("Player", `<select id="vz-p0">${optPlayers(C, v.players[0] || "", "Auto: best overall")}</select>`); }
  if (type === "score"){ h += sec("Rows", `<div class="pills">${[6,8,10,12,16].map(n => `<button class="pill" data-vn="${n}" aria-pressed="${v.n === n}">${n}</button>`).join("")}</div><p class="note" style="margin-top:6px">Top players by average percentile.</p>`); }
  if (["h2h","score","profile","spread"].includes(type)){ const cur = pickStats(ds, v.stats, type === "profile" ? 8 : 7).map(d => d.key), max = type === "profile" ? 10 : 8;
    h += sec("Measures", `<div class="vz-checks">${ds.map(d => `<label><input type="checkbox" data-vs="${esc(d.key)}" ${cur.includes(d.key) ? "checked" : ""} ${!cur.includes(d.key) && cur.length >= max ? "disabled" : ""}>${esc(d.label)}<small>${esc(d.key)}${d.lower ? " ↓" : ""}</small></label>`).join("")}</div>`, `<span>${cur.length}/${max}</span>`); }
  h += sec("Values", `<div class="pills"><button class="pill" data-vm="pg" aria-pressed="${v.mode === "pg"}">Per game</button><button class="pill" data-vm="tot" aria-pressed="${v.mode === "tot"}">Season totals</button></div>`);
  h += sec("Minimum games", `<input type="number" id="vz-min" min="1" max="60" value="${vzMin()}"><p class="note" style="margin-top:6px">${C.length} players qualify. Rates from 1–2 games swing hard, so keep this at 3+ for percentages.</p>`);
  return h;
}
function vzStyle(){
  const v = S.vz;
  return `<div class="vz-sec"><div class="k"><span>Theme</span></div><div class="vz-themes">${Object.entries(THEMES).map(([k,t]) => `<button data-vth="${k}" aria-pressed="${v.theme === k}" style="background:linear-gradient(160deg,${t.bg[0]},${t.bg[1]});color:${t.ink};box-shadow:inset 0 4px 0 ${t.band[0]}">${t.name}</button>`).join("")}</div></div>
  <div class="vz-sec"><div class="k"><span>Highlight colour</span></div><div class="vz-swatch"><button data-vc="" aria-pressed="${!v.acc}" title="Theme default" style="background:conic-gradient(${theme().hi[0]} 0 50%,${(THEMES[v.theme] || THEMES.night).hi[1]} 0)"></button>${SWATCH.map(c => `<button data-vc="${c}" aria-pressed="${v.acc === c}" style="background:${c}" title="${c}"></button>`).join("")}</div></div>
  <div class="vz-sec"><div class="k"><span>Headline</span></div><input type="text" id="vz-title" placeholder="Written from the data" value="${esc(v.title)}"><p class="note" style="margin-top:6px">Leave blank to keep the automatic headline.</p></div>`;
}
function vViz(type){
  const meta = VZ_TYPES.find(t => t[0] === type), c = card(type, S.vz.fmt, (T, id) => BUILD[type](T, id));
  return `<div class="ms-h1"><h1>${meta[1]}</h1><span class="mono">${esc(meta[2])}</span></div>
  <div class="vz-wrap"><div class="vz-side"><div class="panel"><div class="vz-tabs"><button data-vp="data" aria-pressed="${S.vz.panel !== "style"}">Data</button><button data-vp="style" aria-pressed="${S.vz.panel === "style"}">Style</button></div>
    ${S.vz.panel === "style" ? vzStyle() : vzControls(type)}</div></div>
  <div class="vz-stage"><div class="vz-bar"><div class="pills">${Object.entries(FORMATS).map(([k,f]) => `<button class="pill" data-vf="${k}" aria-pressed="${S.vz.fmt === k}">${f[2]}</button>`).join("")}</div>
    <div class="pills"><button class="btn" data-vx="link">Copy link</button><button class="btn" data-vx="svg">SVG</button><button class="btn" data-vx="png" style="background:#1F3A5F;border-color:rgba(104,172,229,.6)">Download PNG</button></div></div>
    <div class="svgbox" id="vzsvg">${c.svg}</div>
    <p class="vz-note">${FORMATS[S.vz.fmt][0]} × ${FORMATS[S.vz.fmt][1]} px. Percentiles compare players inside the filters above, so changing position or games counted changes the cohort.</p></div></div>`;
}
function vzExport(kind){
  const svg = $("#vzsvg svg"); if (!svg) return;
  const src = new XMLSerializer().serializeToString(svg), name = [S.sport, S.tab.slice(2), S.vz.fmt].join("-");
  const plain = (href, ext) => { const a = document.createElement("a"); a.href = href; a.download = name + "." + ext; document.body.appendChild(a); a.click(); a.remove(); };
  const dl = (href, ext, blob) => {   // inside a Claude artifact, saves go through the downloads capability; on the tools site, a normal link
    const c = window.claude && window.claude.use ? window.claude.use("downloads") : null;
    if (!c || !blob) return plain(href, ext);
    c.then(d => d ? d.save({filename:name + "." + ext, data:blob}) : plain(href, ext)).catch(() => {});
  };
  if (kind === "svg"){ const bl = new Blob([src], {type:"image/svg+xml"}), u = URL.createObjectURL(bl); dl(u, "svg", bl); setTimeout(() => URL.revokeObjectURL(u), 3000); return; }
  if (kind === "link"){ const done = () => { const b = document.querySelector('[data-vx="link"]'); if (b){ b.textContent = "Link copied"; setTimeout(() => b.textContent = "Copy link", 1800); } };
    (navigator.clipboard ? navigator.clipboard.writeText(location.href) : Promise.reject()).then(done, () => { prompt("Copy this link", location.href); }); return; }
  const [W, H] = FORMATS[S.vz.fmt], img = new Image(), u = URL.createObjectURL(new Blob([src], {type:"image/svg+xml;charset=utf-8"}));
  img.onload = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; c.getContext("2d").drawImage(img, 0, 0, W, H); URL.revokeObjectURL(u);
    c.toBlob(b => { const h = URL.createObjectURL(b); dl(h, "png", b); setTimeout(() => URL.revokeObjectURL(h), 3000); }, "image/png"); };
  img.onerror = () => { URL.revokeObjectURL(u); alert("PNG export failed in this browser. Use SVG instead."); };
  img.src = u;
}
function vzClick(b){
  const v = S.vz, d = b.dataset;
  if (d.vp) v.panel = d.vp;
  else if (d.vq) v.q = +d.vq;
  else if (d.vn) v.n = +d.vn;
  else if (d.vm) v.mode = d.vm;
  else if (d.vth != null) v.theme = d.vth;
  else if (d.vc != null) v.acc = d.vc;
  else if (d.vf) v.fmt = d.vf;
  else if (d.vx) return vzExport(d.vx), true;
  else return false;
  render(); return true;
}
function vzChange(t){
  const v = S.vz, ds = vzDefs();
  if (t.dataset && t.dataset.vs != null){ const cur = pickStats(ds, v.stats, S.tab === "v-profile" ? 8 : 7).map(d => d.key), k = t.dataset.vs; v.stats = t.checked ? [...cur.filter(x => x !== k), k] : cur.filter(x => x !== k); if (!v.stats.length) v.stats = cur; return true; }
  if (!t.id || !t.id.startsWith("vz-")) return false;
  const id = t.id.slice(3);
  if (/^ov\d$/.test(id)){ const cur = v.ov.length ? [...v.ov] : pickStats(ds, [], 3).map(d => d.key); cur[+id[2]] = t.value; v.ov = cur.filter((x,i) => x || i < 2); }
  else if (id === "x" || id === "y") v[id] = t.value;
  else if (/^p\d$/.test(id)){ const cur = [...v.players]; cur[+id[1]] = t.value; v.players = cur.map(x => x || "").filter((x,i,a) => x && a.indexOf(x) === i); }
  else if (id === "min") v.min = Math.max(1, +t.value || 1);
  else if (id === "title"){ v.title = t.value; }
  return true;
}
function vzHashWrite(p){
  if (!S.tab.startsWith("v-")) return; const v = S.vz;
  p.set("th", v.theme); p.set("f", v.fmt); p.set("m", v.mode); if (v.min != null) p.set("min", v.min); if (v.acc) p.set("c", v.acc.slice(1));
  if (S.tab === "v-overlap"){ if (v.ov.length) p.set("ov", v.ov.join(",")); p.set("q", v.q); }
  if (S.tab === "v-scatter"){ if (v.x) p.set("x", v.x); if (v.y) p.set("y", v.y); }
  if (["v-h2h","v-score","v-profile","v-spread"].includes(S.tab) && v.stats.length) p.set("st", v.stats.join(","));
  if (S.tab === "v-score") p.set("n", v.n);
  if (v.players.length && S.tab !== "v-score") p.set("pl", v.players.join("|"));
  if (v.title) p.set("ti", v.title);
}
function vzHashRead(p){
  const v = S.vz, g = k => p.get(k);
  if (g("th") && THEMES[g("th")]) v.theme = g("th"); if (g("f") && FORMATS[g("f")]) v.fmt = g("f"); if (g("m")) v.mode = g("m") === "tot" ? "tot" : "pg";
  if (g("min")) v.min = Math.max(1, +g("min") || 1); if (g("c")) v.acc = "#" + g("c").replace(/[^0-9a-f]/gi, "").slice(0, 6);
  if (g("ov")) v.ov = g("ov").split(","); if (g("q")) v.q = +g("q") || 0.25; if (g("x")) v.x = g("x"); if (g("y")) v.y = g("y");
  if (g("st")) v.stats = g("st").split(","); if (g("n")) v.n = +g("n") || 10; if (g("pl")) v.players = g("pl").split("|"); if (g("ti")) v.title = g("ti");
}
function vzReset(){ Object.assign(S.vz, {x:null, y:null, ov:[], stats:[], players:[]}); }

/* ---------- v0.3 overrides of the classic page's boot, render, events and link state ---------- */
S.tab = "overview";
async function boot(){
  try {
    S.cfg = await getJSON(MS_BASE + "sports.config.json");
    S.index = (await getJSON(MS_BASE + "data/index.json")).sports;
  } catch (e){ $("#status").textContent = "Could not load the stats files (" + e.message + ")."; return; }
  readHash();
  buildNav();
  $("#railbtn").addEventListener("click", () => { const on = document.body.classList.toggle("ms-rail"); try { localStorage.setItem("ms-rail", on ? "1" : "0"); } catch (e){} });
  $("#hubmenu").addEventListener("click", e => { e.stopPropagation(); document.body.classList.toggle("ms-open"); });
  $("#scope").innerHTML = SCOPES.map(([k,l]) => `<button class="pill" data-scope="${k}">${l}</button>`).join("");
  $("#sportSel").innerHTML = S.index.map(x => `<option value="${x.sport}">${esc(x.label)}</option>`).join("");
  document.addEventListener("click", onClick); document.addEventListener("change", onChange);
  await loadSport(S.sport && S.index.some(x => x.sport === S.sport) ? S.sport : S.index[0].sport, true);
}
async function loadSport(id, keep){
  S.sport = id; S.sp = S.cfg.sports[id];
  try { S.data = await getJSON(MS_BASE + "data/" + id + ".json"); } catch (e){ $("#status").textContent = "No data file for this sport yet."; return; }
  useData(keep);
}
function render(){
  document.querySelectorAll("[data-scope]").forEach(b => b.setAttribute("aria-pressed", b.dataset.scope === S.scope));
  const D = S.data, c = D.check || {};
  $("#status").innerHTML = `${logo(D.logo, 22, "")}<b>${esc(D.label)} ${D.season}</b> · ${D.games.length} games · last game <b>${D.games.length ? dshort(D.games[D.games.length-1].date) : "–"}</b> · updated <b>${esc((D.pulled_at || "").slice(0,10))}</b> · season-total check <b>${c.matched}/${c.compared}</b>${(c.mismatches || []).length ? " · " + c.mismatches.length + " to review (Data)" : ""}`;
  const v = $("#view");
  if (!games().length){ v.innerHTML = `<div class="panel">No games match this filter.</div>`; navState(); writeHash(); return; }
  const VIEWS = {overview:vOverview, team:vTeam, leaders:vLeaders, player:vPlayer, game:vGame, data:vData, studio:vStudio};
  if (S.tab.startsWith("v-") && BUILD[S.tab.slice(2)]) v.innerHTML = vViz(S.tab.slice(2));
  else { if (!VIEWS[S.tab]) S.tab = "overview"; v.innerHTML = VIEWS[S.tab](); }
  v.querySelectorAll('a[href="sports.config.json"],a[href="tools/pull_stats.py"]').forEach(a => a.setAttribute("href", MS_BASE + a.getAttribute("href")));
  navState(); writeHash();
}
function onClick(e){
  if (document.body.classList.contains("ms-open") && !e.target.closest("#msnav,#hubmenu")) document.body.classList.remove("ms-open");
  const a = e.target.closest("[data-acc]");
  if (a){
    if (document.body.classList.contains("ms-rail")){ document.body.classList.remove("ms-rail"); try { localStorage.setItem("ms-rail", "0"); } catch (x){} a.setAttribute("aria-expanded", "true"); NAVOPEN[a.dataset.acc] = true; }
    else { const on = a.getAttribute("aria-expanded") !== "true"; a.setAttribute("aria-expanded", on); NAVOPEN[a.dataset.acc] = on; }
    try { localStorage.setItem("ms-nav", JSON.stringify(NAVOPEN)); } catch (x){}
    return;
  }
  const vb = e.target.closest("[data-vp],[data-vq],[data-vn],[data-vm],[data-vth],[data-vc],[data-vf],[data-vx]"); if (vb && vzClick(vb)) return;
  const b = e.target.closest("[data-sport],[data-tab],[data-scope],[data-mode],[data-sort],[data-player],[data-csv],[data-gamerow]"); if (!b) return;
  if (b.tagName === "A") e.preventDefault();
  if (b.dataset.sport){ vzReset(); return loadSport(b.dataset.sport); }
  if (b.dataset.tab){ document.body.classList.remove("ms-open"); if (b.dataset.tab !== S.tab && b.dataset.tab.startsWith("v-")) S.vz.title = ""; S.tab = b.dataset.tab; }
  if (b.dataset.scope) S.scope = b.dataset.scope;
  if (b.dataset.mode) S.mode = b.dataset.mode;
  if (b.dataset.sort){ const k = b.dataset.sort; S.sort = S.sort && S.sort.k === k ? {k, dir:-S.sort.dir} : {k, dir:-1}; }
  if (b.dataset.player){ S.player = b.dataset.player; S.tab = "player"; S.line = null; }
  if (b.dataset.gamerow){ S.game = b.dataset.gamerow; S.tab = "game"; }
  if (b.dataset.csv) return csv(b.dataset.csv);
  render(); if (b.dataset.player || b.dataset.gamerow || b.dataset.tab) window.scrollTo({top:0});
}
function onChange(e){
  const t = e.target;
  if (t.id === "sportSel"){ vzReset(); return loadSport(t.value); }
  if (vzChange(t)) return render();
  if (t.id === "grp"){ vzReset(); S.grp = t.value; S.stat = null; S.player = null; S.line = null; S.sort = null; fillStats(); fillPos(); }
  else if (t.id === "pos"){ S.pos = t.value; S.player = null; S.line = null; }
  else if (t.id === "stat"){ S.stat = t.value; S.line = null; }
  else if (t.id === "player"){ S.player = t.value; S.line = null; }
  else if (t.id === "line"){ S.line = t.value === "" ? null : +t.value; }
  else if (t.id === "game") S.game = t.value;
  else if (t.id === "tstat") S.tstat = t.value;
  else if (t.id === "mingp") S.minGP = Math.max(1, +t.value || 1);
  else if (t.id === "file") return loadFile(t.files[0]);
  else return;
  render();
}
function readHash(){ const p = new URLSearchParams(location.hash.slice(1)); p.forEach((v,k) => { if (["sport","tab","grp","stat","player","game","scope","pos"].includes(k)) S[k] = v; }); vzHashRead(p); }
function writeHash(){ const p = new URLSearchParams(); ["sport","tab","grp","stat","scope","pos"].forEach(k => S[k] && p.set(k, S[k])); if (S.tab === "player" && S.player) p.set("player", S.player); if (S.tab === "game" && S.game) p.set("game", S.game); vzHashWrite(p); history.replaceState(null, "", "#" + p); }
boot();
