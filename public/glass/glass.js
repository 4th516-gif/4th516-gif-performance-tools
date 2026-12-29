/* JARVIS report shell (v2, Nov 2026): charcoal frame, accordion sidebar, widget panels.
   Loads this folder's tool (app.html, unchanged) and adds the skin and shell before it draws.
   data-keep lists the readout and report areas the skin must not touch.
   data-shell-only: page draws itself; only the frame, sidebar and top bar are added.
   v1 (Matte Navy + Glass) is kept at /glass/glass-v1.js. */
(function(){
var me=document.currentScript,keep=me.getAttribute('data-keep')||'.x-none',home=me.hasAttribute('data-home'),shellOnly=me.hasAttribute('data-shell-only');
var SRC=home?'/home.html':'app.html';
var BASE=['bg','surface','ink','muted','line','accent','accent-soft','onaccent','good','warn','bad'];

/* ---------- skin: charcoal, flat panels with title bars ---------- */
var T=`:root{@CAPTURE@}
html body{--bg:#17191C;--surface:#1F2226;--ink:#E8EAED;--muted:#A3A9B1;--line:rgba(255,255,255,.09);
--accent:#68ACE5;--accent-soft:rgba(104,172,229,.16);--onaccent:#0B1A33;--good:#4CC38A;--warn:#E8A33D;--bad:#E5585C;
--page:#1F2226;--shade:rgba(255,255,255,.04);--rule:rgba(255,255,255,.10);--grid:rgba(255,255,255,.10);--panel:#1F2226;
background:#17191C!important;color:var(--ink);color-scheme:dark}
html body :is(@KEEP@){@RESTORE@;color:var(--ink);color-scheme:normal;background-color:var(--o-bg,var(--o-page,#F2F4F6));border-radius:6px;padding:14px}
html body :is(h1,h2,h3,h4,summary):not(@NOT@){color:#F3F4F6;text-transform:none!important;letter-spacing:0!important}
html body h1:not(@NOT@){font-weight:600}
html body :is(.kicker,.lede,.note,.status,.hint,label,.lab):not(@NOT@){color:var(--muted);text-transform:none!important;letter-spacing:0!important}
html body :is(.card,.panel,.slicer,.rail,.guide,.fold,nav.toc,header.top,header.mast,.staff):not(@NOT@){background:#1F2226!important;border:1px solid rgba(255,255,255,.08)!important;border-radius:6px!important;box-shadow:0 1px 0 rgba(0,0,0,.35)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
html body :is(.card,.panel,.slicer,.rail,.guide,.fold):not(@NOT@) > :is(h2,h3,h4,summary):first-child{margin:-16px -18px 16px!important;padding:10px 18px!important;background:#272A2F;border-bottom:1px solid rgba(255,255,255,.07);border-radius:6px 6px 0 0;font-size:14px!important;line-height:20px!important;font-weight:600!important;font-family:inherit!important}
html body :is(header.top,header.mast,.staff,nav.toc):not(@NOT@){padding:16px 18px}
html body :is(.rc,.up,.slot,.gate,.toolcard,.tcard):not(@NOT@){background:#24272C!important;border:1px solid rgba(255,255,255,.08)!important;border-radius:6px!important;box-shadow:none!important;transition:background-color .15s ease,border-color .15s ease}
html body :is(.rc,.up):not(@NOT@):hover{background:#2A2E34!important}
html body .rc[data-on=true]:not(@NOT@){background:#24272C!important;border-color:#68ACE5!important;box-shadow:inset 0 2px 0 #68ACE5!important}
html body :is(.chips > li,.chips > span):not(@NOT@){background:#2A2E34;border:1px solid rgba(255,255,255,.10);color:var(--ink);border-radius:4px}
html body :is(select,input[type=text],input[type=number],input[type=date],input[type=time],input[type=search],input[type=file],textarea):not(@NOT@){background:#121417!important;color:var(--ink);border:1px solid rgba(255,255,255,.12)!important;border-radius:4px!important;box-shadow:none!important}
html body :is(select option,select optgroup){background:#1F2226;color:#E8EAED}
html body :is(input,textarea)::placeholder{color:#7D848D}
html body button:not(@NOT@),html body input[type=file]:not(@NOT@)::file-selector-button{border-radius:4px!important;font-weight:500;color:#E8EAED;border:1px solid rgba(255,255,255,.12);background:#2C3036;box-shadow:none;transition:background-color .15s ease,border-color .15s ease}
html body button:not(@NOT@){text-transform:none!important;letter-spacing:0!important}
html body button:not(@NOT@):hover:not(:disabled){background:#353A41;border-color:rgba(255,255,255,.18)}
html body button:not(@NOT@):active:not(:disabled){transform:scale(.98)}
html body button:not(@NOT@):disabled{opacity:.45}
html body button.ghost:not(@NOT@){background:transparent;color:#E8EAED;border:1px solid rgba(255,255,255,.12)}
html body button.ghost:not(@NOT@):hover:not(:disabled){background:#24272C}
html body input[type=file]:not(@NOT@)::file-selector-button{padding:6px 14px;margin-right:12px;cursor:pointer}
html body :is(.seg,.viewtabs,.dseg):not(@NOT@){gap:2px;padding:2px;border-radius:4px;background:#121417;border:1px solid rgba(255,255,255,.10)}
html body :is(.seg,.viewtabs,.dseg):not(@NOT@) button{margin:0;color:#C4C9D0;border:0;background:transparent;border-radius:3px!important}
html body :is(.seg,.viewtabs,.dseg):not(@NOT@) button:is([aria-selected=true],[aria-pressed=true],.on,.active){color:#0B1A33;background:#68ACE5}
html body .step:not(@NOT@){border-radius:50%;color:#0B1A33;background:#68ACE5;box-shadow:none}
html body :is(button,select,input,textarea,a):not(@NOT@):focus-visible{outline:2px solid #68ACE5;outline-offset:2px}
html body a:not(@NOT@){color:#8CC4F0}`;

var HOME=`body{background:#0B1A33!important;isolation:isolate}
body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(40vw 40vw at 15% 15%,rgba(0,45,114,.55),transparent 70%),radial-gradient(45vw 45vw at 88% 75%,rgba(104,172,229,.12),transparent 70%);filter:blur(30px)}
#grid{opacity:.08}
header{background:rgba(255,255,255,.04);border-bottom-color:rgba(255,255,255,.1);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}
.title h1{text-shadow:none;color:#fff;font-weight:600}
.ring{box-shadow:none;border-color:rgba(255,255,255,.18)}
.dot{box-shadow:none}
a.tool{clip-path:none;border-radius:22px;padding:16px 18px;color:#fff;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);-webkit-backdrop-filter:blur(20px) saturate(140%);backdrop-filter:blur(20px) saturate(140%);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 12px 28px rgba(0,0,0,.28);transition:transform .25s ease,box-shadow .25s ease,background .25s,border-color .25s}
a.tool::before{display:none}
a.tool p{color:#B9CBE0}
a.tool .tag span:last-child{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:1px 10px;color:#CFE4F7}
a.tool:hover,a.tool:focus-visible,.col.right a.tool:hover{transform:translateY(-5px);background:linear-gradient(145deg,rgba(0,45,114,.85),rgba(32,92,160,.55) 60%,rgba(104,172,229,.35));border-color:rgba(140,196,240,.45);box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 18px 36px rgba(0,20,60,.45)}
a.tool:active{transform:translateY(-1px)}`;

/* ---------- shell: sidebar + top bar ---------- */
var NAV=[
 {id:'gps',name:'GPS',ic:'M3 12h4l3-8 4 16 3-8h4',items:[['/gps/','Staff Report','Live'],['/gps-condensed/','Condensed (coach)','Live'],['/gps-reports/','GPS hub','']]},
 {id:'force',name:'Force & Readiness',ic:'M4 20V10M10 20V4M16 20v-7M22 20H2',items:[['/vald/','ForceDecks + NordBord','Live'],['/eccentric/','Eccentric & Braking','Alt'],['/neuro-load/','Neuro Load Takeaway','Pilot'],['/radar/','Performance Radar','Live'],['/motion-lab/','motion-lab Uploader','Pilot'],['/force/','Force hub','']]},
 {id:'speed',name:'Speed',ic:'M13 2 4 14h7l-1 8 9-12h-7z',items:[['/smartspeed/','SmartSpeed Profile','Live'],['/ratio/','Ratio Calculator','Live'],['/speed/','Speed hub','']]},
 {id:'plan',name:'Planners',ic:'M3 6h18M3 12h18M3 18h12M8 3v6M16 3v6',items:[['/periodization/','Periodization','Live'],['/training-zones/','Training Zones','Live'],['/warmup/','Warm-Up Builder','Live'],['/srpe-load/','sRPE Load Builder','Live'],['/planners/','Planners hub','']]},
 {id:'rtp',name:'Games & RTP',ic:'M12 21s-7-4.5-7-11a7 7 0 0 1 14 0c0 6.5-7 11-7 11zM12 7v6M9 10h6',items:[['/match-stats/','Match Stats','Pilot'],['/match-stats/expanded/','Match Stats Expanded','Pilot'],['/rtp/','RTP Timeline Builder','Pilot'],['/test-hub/rtp-hub/','Return to Play Hub','Demo'],['/test-hub/status-board/','Athlete Status Board','Demo'],['/test-hub/','Pilots hub','']]},
 {id:'ref',name:'Reference',ic:'M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4zM18 20h2V8',items:[['/fieldguide/','Field Guide','Live'],['/reference/speed-zones/','Individual Speed Zones',''],['/reference/smartspeed-config/','SmartSpeed config guide',''],['/reference/training-zones/','Training Zones guide',''],['/intern-ed/','Intern Education','Draft']]}
];
var SH=`html body aside.jv-side{background:#101214!important;color:#C4C9D0!important}html body .jv-top{background:#141619!important}
html body .jv-side :is(.jv-nav,.jv-grp,.jv-sub,.jv-foot){background:transparent!important;box-shadow:none!important;position:static!important;width:auto!important;height:auto!important;border-radius:0!important;margin:0!important;max-width:none!important}
html body .jv-side :is(nav,div,span,b,small,i){color:inherit;opacity:1}
html body .jv-side a,html body .jv-top a{color:inherit;text-decoration:none}
html body .jv-side button,html body .jv-top button{margin:0;background:transparent!important;border:0!important;box-shadow:none!important;border-radius:4px!important;color:inherit!important;font-weight:400;text-transform:none;letter-spacing:0;min-height:0;transform:none!important}
html body .jv-side :is(.jv-row,.jv-grp>button):hover{background:#1B1E22!important;color:#F3F4F6!important}
html body .jv-side .jv-sub a{color:#A3A9B1}html body .jv-side .jv-sub a:hover,html body .jv-side .jv-sub a[aria-current=page],html body .jv-side .jv-row[aria-current=page]{color:#F3F4F6}
html body .jv-side .jv-sub a[aria-current=page]{background:#1F2329}
html body .jv-side .jv-row,html body .jv-side .jv-grp>button{color:#C4C9D0}html body .jv-side .jv-grp>button[aria-expanded=true]{color:#F3F4F6!important}
.jv-side{position:fixed;z-index:9000;top:0;left:0;bottom:0;width:240px;box-sizing:border-box;display:flex;flex-direction:column;background:#101214;border-right:1px solid rgba(255,255,255,.07);font:14px/20px "Source Sans 3","Segoe UI",system-ui,sans-serif;color:#C4C9D0;overflow-y:auto}
.jv-side *{box-sizing:border-box}
.jv-brand{display:flex;align-items:center;gap:10px;height:56px;padding:0 16px;border-bottom:1px solid rgba(255,255,255,.07);color:#F3F4F6;text-decoration:none!important}
.jv-brand img{width:28px;height:28px;object-fit:contain}
.jv-brand b{display:block;font-weight:600;font-size:15px;line-height:18px;letter-spacing:.02em}
.jv-brand small{display:block;font-size:12px;line-height:16px;color:#8A9099}
.jv-nav{padding:8px;display:flex;flex-direction:column;gap:2px}
.jv-row,.jv-grp>button{display:flex;align-items:center;gap:10px;width:100%;height:36px;padding:0 10px;border:0;border-radius:4px;background:transparent;color:#C4C9D0;font:inherit;text-align:left;text-decoration:none!important;cursor:pointer;transition:background-color .15s ease,color .15s ease}
.jv-row:hover,.jv-grp>button:hover{background:#1B1E22;color:#F3F4F6}
.jv-row svg,.jv-grp>button svg{flex:none;width:18px;height:18px;stroke:currentColor;stroke-width:1.5;fill:none;stroke-linecap:round;stroke-linejoin:round}
.jv-grp>button .jv-chev{margin-left:auto;width:14px;height:14px;transition:transform .18s cubic-bezier(.22,1,.36,1)}
.jv-grp>button[aria-expanded=true] .jv-chev{transform:rotate(90deg)}
.jv-grp>button[aria-expanded=true]{color:#F3F4F6}
.jv-sub{display:none;flex-direction:column;gap:2px;padding:2px 0 8px 28px}
.jv-grp>button[aria-expanded=true]+.jv-sub{display:flex}
.jv-sub a{display:flex;align-items:center;justify-content:space-between;gap:8px;height:32px;padding:0 10px;border-radius:4px;color:#A3A9B1;text-decoration:none!important;transition:background-color .15s ease,color .15s ease}
.jv-sub a:hover{background:#1B1E22;color:#F3F4F6}
.jv-sub a[aria-current=page],.jv-row[aria-current=page]{background:#1F2329;color:#F3F4F6;box-shadow:inset 0 0 0 1px rgba(104,172,229,.35)}
.jv-sub a i{font-style:normal;font:11px/16px "JetBrains Mono",ui-monospace,monospace;color:#7D848D}
.jv-foot{margin-top:auto;padding:8px;border-top:1px solid rgba(255,255,255,.07)}
.jv-top{position:fixed;z-index:8999;top:0;left:240px;right:0;height:48px;display:flex;align-items:center;gap:12px;padding:0 24px;background:#141619;border-bottom:1px solid rgba(255,255,255,.07);font:14px/20px "Source Sans 3","Segoe UI",system-ui,sans-serif;color:#A3A9B1}
.jv-top b{color:#F3F4F6;font-weight:600}
.jv-top .jv-sep{color:#5D636B}
.jv-clock{margin-left:auto;font:12px/16px "JetBrains Mono",ui-monospace,monospace;color:#8A9099;font-variant-numeric:tabular-nums}
.jv-menu{display:none;width:36px;height:36px;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,.12)!important;border-radius:4px!important;background:#1F2226!important;color:#E8EAED!important;padding:0!important}
.jv-menu svg{width:18px;height:18px;stroke:currentColor;stroke-width:1.5;fill:none}
html body.jv-on{padding-left:240px!important;padding-top:48px!important;box-sizing:border-box}
@media (max-width:899px){.jv-side{transform:translateX(-100%);transition:transform .25s cubic-bezier(.22,1,.36,1);box-shadow:none}
 body.jv-open .jv-side{transform:none;box-shadow:0 0 0 100vmax rgba(0,0,0,.5)}
 .jv-top{left:0;padding:0 12px}.jv-menu{display:inline-flex}
 html body.jv-on{padding-left:0!important}}
@media print{.jv-side,.jv-top{display:none!important}html body.jv-on{padding:0!important}}`;

/* per-page palette remaps for pages that draw themselves (shell-only) */
var CH='--jv-bg:#17191C;';
var PAGES={
 '/motion-lab/':'html body{--ink:#E8EAED;--muted:#A3A9B1;--line:#2E3238;--bg:#17191C;--card:#1F2226;--accent:#68ACE5;--ok:#4CC38A;--watch:#E8A33D;--flag:#E5585C;color-scheme:dark;background:#17191C!important}',
 '/rtp/':'html body{--bg:#17191C;--surface:#1F2226;--sunk:#121417;--line:#2E3238;--fg:#E8EAED;--muted:#A3A9B1;--accent:#68ACE5;--accent-ink:#0B1A33;--today:#FB923C;--due:#3A3110;--due-ink:#F3D97A;color-scheme:dark;background:#17191C!important;color:#E8EAED!important}',
 '/periodization/':'html body{--bg:#17191C;--panel:#1F2226;--panel2:#24272C;--line:#2E3238;--line-soft:#26292E;--fg:#E8EAED;--muted:#A3A9B1;--glow:transparent;background:#17191C!important}',
 '/srpe-load/':'html body{--bg:#17191C;--panel:#1F2226;--panel2:#24272C;--line:#2E3238;--line-soft:#26292E;--fg:#E8EAED;--muted:#A3A9B1;--glow:transparent;background:#17191C!important}',
 '/match-stats/':'html body{background:#17191C!important}',
 '/match-stats/expanded/':'html body{background:#17191C!important}'
};
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function svg(d){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'}
function shell(doc){
  if(doc.querySelector('.jv-side'))return;
  var path=location.pathname.replace(/index\.html$/,''),cur=null,curName='';
  NAV.forEach(function(g){g.items.forEach(function(it){if(it[0]===path){cur=g;curName=it[1]}})});
  var open={};try{open=JSON.parse(localStorage.getItem('jv-open')||'{}')}catch(e){}
  if(cur)open[cur.id]=true;
  var h='<aside class="jv-side" id="jv-side" aria-label="All tools"><a class="jv-brand" href="/"><img src="/logo/jaris-shield.webp" alt=""><span><b>JARVIS</b><small>Johns Hopkins Sport Science</small></span></a><nav class="jv-nav">'
   +'<a class="jv-row" href="/">'+svg('M3 11 12 4l9 7v9H3z')+'Home</a>';
  NAV.forEach(function(g){var on=!!open[g.id];
    h+='<div class="jv-grp"><button type="button" aria-expanded="'+on+'" data-g="'+g.id+'">'+svg(g.ic)+esc(g.name)+'<svg class="jv-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button><div class="jv-sub">';
    g.items.forEach(function(it){h+='<a href="'+it[0]+'"'+(it[0]===path?' aria-current="page"':'')+'><span>'+esc(it[1])+'</span>'+(it[2]?'<i>'+it[2]+'</i>':'')+'</a>'});
    h+='</div></div>'});
  h+='</nav><div class="jv-foot"><a class="jv-row" href="/all-tools/">'+svg('M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z')+'All tools</a></div></aside>'
   +'<div class="jv-top"><button type="button" class="jv-menu" aria-label="Menu" aria-controls="jv-side">'+svg('M4 7h16M4 12h16M4 17h16')+'</button>'
   +(cur?'<span>'+esc(cur.name)+'</span><span class="jv-sep">/</span><b>'+esc(curName)+'</b>':'<b>'+esc(doc.title||'JARVIS')+'</b>')
   +'<span class="jv-clock" aria-hidden="true"></span></div>';
  var st=doc.createElement('style');st.id='jv-shell';st.textContent=SH+(shellOnly&&PAGES[path]?'\n'+PAGES[path]:'');doc.head.appendChild(st);
  var fl=doc.createElement('link');fl.rel='stylesheet';fl.href='https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap';doc.head.appendChild(fl);
  doc.body.insertAdjacentHTML('afterbegin',h);doc.body.classList.add('jv-on');
  doc.querySelectorAll('.jv-grp>button').forEach(function(b){b.addEventListener('click',function(){var on=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',on);open[b.dataset.g]=on;try{localStorage.setItem('jv-open',JSON.stringify(open))}catch(e){}})});
  doc.querySelector('.jv-menu').addEventListener('click',function(){doc.body.classList.toggle('jv-open')});
  doc.addEventListener('click',function(e){if(doc.body.classList.contains('jv-open')&&!e.target.closest('.jv-side,.jv-menu'))doc.body.classList.remove('jv-open')});
  var ck=doc.querySelector('.jv-clock');function tick(){var d=new Date();ck.textContent=d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})+' · '+d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}tick();setInterval(tick,30000);
  if(!shellOnly&&!home){var ts=doc.createElement('script');ts.src='/glass/tiles.js';ts.defer=true;doc.body.appendChild(ts)}
}
window.JVShell=shell;

function names(h){var n={},m,r,a=new RegExp(':root[^{]*[{]([^}]*)[}]','g'),b;
  BASE.forEach(function(v){n[v]=1});
  while((m=a.exec(h))){b=new RegExp('--([A-Za-z0-9-]+)[ ]*:','g');while((r=b.exec(m[1])))if(r[1].indexOf('o-')!==0)n[r[1]]=1}
  return Object.keys(n).sort()}
function css(h){if(home)return HOME;var v=names(h);
  return T.split('@CAPTURE@').join(v.map(function(x){return '--o-'+x+':var(--'+x+')'}).join(';'))
   .split('@RESTORE@').join(v.map(function(x){return '--'+x+':var(--o-'+x+')'}).join(';'))
   .split('@NOT@').join(':is('+keep+'),:is('+keep+') *,.jv-side,.jv-side *,.jv-top,.jv-top *').split('@KEEP@').join(keep)}

if(shellOnly){
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){shell(document)});else shell(document);
  return;
}
fetch(SRC+location.search,{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.text()})
.then(function(h){var tag='<style id="glass-skin">'+css(h)+'</style>',i=h.lastIndexOf('</body>');
  h=i>=0?h.slice(0,i)+tag+h.slice(i):h+tag;
  if(!home&&h.indexOf('[data-theme="dark"]')>=0&&!/<html[^>]*data-theme/i.test(h))h=h.replace(/<html/i,'<html data-theme="dark"');
  document.open();document.write(h);document.close();
  if(!home){if(document.body)shell(document);else document.addEventListener('DOMContentLoaded',function(){shell(document)})}
  if(location.hash)setTimeout(function(){var e=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(e)e.scrollIntoView()},300)})
.catch(function(){location.replace(SRC+location.search+location.hash)});
})();
