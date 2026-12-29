/* Match Stats Expanded (v0.3): reads the classic page (../index.html) for its stats engine and views,
   then adds the left hub menu, Overview and Visual Studio (hub.css, body.html, hub.js). The classic page is not changed. */
(async function(){
const ld = document.getElementById("ld");
try {
  const get = async u => { const r = await fetch(u, {cache:"no-cache"}); if (!r.ok) throw new Error(u + " " + r.status); return r.text(); };
  let [h, css, body, js] = await Promise.all([get("../index.html"), get("hub.css"), get("body.html"), get("hub.js")]);
  const cut = (a, b) => { const i = h.indexOf(a); if (i < 0) throw new Error("classic page changed: " + a.slice(0, 30)); h = h.slice(0, i) + b + h.slice(i + a.length); };
  cut("svg text{font:11px system-ui,sans-serif;fill:var(--muted)}", "");
  cut("</style>", css + "</style>");
  h = h.replace(/<title>[^<]*<\/title>/, "<title>Match Stats Expanded · JARVIS</title>");
  const i = h.indexOf("<body>"), j = h.indexOf("<script>", i); if (i < 0 || j < 0) throw new Error("classic page changed: body");
  h = h.slice(0, i) + body + h.slice(j);
  cut("\nboot();\n</script>", "\n</script>\n<script>\nconst MS_BASE = \"../\";\n" + js + "</script>");
  document.open(); document.write(h); document.close();
} catch (e){ ld.textContent = "Could not load Match Stats Expanded (" + e.message + "). The classic page is at /match-stats/."; }
})();
