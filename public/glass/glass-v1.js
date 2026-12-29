/* Matte Navy + Glass skin loader (v1, Nov 2026).
   Loads this folder's tool (app.html, unchanged) and adds the skin before it draws.
   data-keep lists the readout and report areas the skin must not touch. */
(function(){
var me=document.currentScript,keep=me.getAttribute('data-keep')||'.x-none',home=me.hasAttribute('data-home');
var SRC=home?'/home.html':'app.html';
var BASE=['bg','surface','ink','muted','line','accent','accent-soft','onaccent','good','warn','bad'];
var T=`:root{@CAPTURE@}
html body{--bg:#0B1A33;--surface:rgba(255,255,255,.055);--ink:#EAF2FB;--muted:#9DB1C9;--line:rgba(255,255,255,.12);
--accent:#8CC4F0;--accent-soft:rgba(104,172,229,.14);--onaccent:#06132B;--good:#6FD3A2;--warn:#F2B36B;--bad:#F59A92;
--page:#13264A;--shade:rgba(255,255,255,.06);--rule:rgba(255,255,255,.14);--grid:rgba(255,255,255,.14);--panel:rgba(255,255,255,.055);
background:#0B1A33!important;color:var(--ink);isolation:isolate;color-scheme:dark}
html body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;
background:radial-gradient(40vw 40vw at 12% 8%,rgba(0,45,114,.55),transparent 70%),radial-gradient(45vw 45vw at 92% 70%,rgba(104,172,229,.12),transparent 70%),radial-gradient(35vw 35vw at 55% 105%,rgba(0,45,114,.35),transparent 70%);filter:blur(30px)}
html body :is(@KEEP@){@RESTORE@;color:var(--ink);color-scheme:normal;background-color:var(--o-bg,var(--o-page,#F2F4F6));border-radius:20px;padding:14px}
html body :is(h1,h2,h3,summary):not(@NOT@){color:#fff}
html body :is(.kicker,.lede,.note,.status,.hint,label,.lab):not(@NOT@){color:var(--muted)}
html body :is(.card,.panel,.slicer,.rail,.guide,.fold,nav.toc,header.top,header.mast,.staff):not(@NOT@){background:rgba(255,255,255,.055)!important;border:1px solid rgba(255,255,255,.12)!important;border-radius:24px;-webkit-backdrop-filter:blur(22px) saturate(140%);backdrop-filter:blur(22px) saturate(140%);box-shadow:inset 0 1px 0 rgba(255,255,255,.10),0 18px 40px rgba(0,0,0,.30)}
html body :is(header.top,header.mast,.staff,nav.toc):not(@NOT@){padding:16px 18px}
html body :is(.rc,.up,.slot,.gate,.toolcard,.tcard):not(@NOT@){background:rgba(255,255,255,.045);border-color:rgba(255,255,255,.12);border-radius:20px;box-shadow:inset 0 1px 0 rgba(255,255,255,.08);transition:transform .25s ease,box-shadow .25s ease}
html body :is(.rc,.up):not(@NOT@):hover{transform:translateY(-4px);box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 14px 30px rgba(0,0,0,.35)}
html body .rc[data-on=true]:not(@NOT@){border-color:rgba(140,196,240,.45);background:linear-gradient(145deg,rgba(0,45,114,.85),rgba(32,92,160,.55) 60%,rgba(104,172,229,.35));box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 16px 36px rgba(0,20,60,.45)}
html body :is(.chips > li,.chips > span):not(@NOT@){background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);color:var(--ink);border-radius:999px}
html body :is(select,input[type=text],input[type=number],input[type=date],input[type=time],input[type=search],input[type=file],textarea):not(@NOT@){background:rgba(4,12,28,.45);color:var(--ink);border:1px solid rgba(255,255,255,.14);border-radius:14px;box-shadow:inset 0 1px 2px rgba(0,0,0,.25)}
html body :is(select option,select optgroup){background:#13264A;color:#EAF2FB}
html body :is(input,textarea)::placeholder{color:#7189A8}
html body button:not(@NOT@),html body input[type=file]:not(@NOT@)::file-selector-button{border-radius:999px;font-weight:600;color:#06132B;border:1px solid rgba(255,255,255,.55);background:linear-gradient(180deg,rgba(255,255,255,.96),rgba(214,232,248,.88));box-shadow:inset 0 1px 0 #fff,0 6px 18px rgba(0,0,0,.28);transition:transform .2s ease,box-shadow .2s ease,background .2s}
html body button:not(@NOT@):hover:not(:disabled){transform:translateY(-2px);box-shadow:inset 0 1px 0 #fff,0 10px 24px rgba(0,0,0,.32),0 0 22px rgba(104,172,229,.35)}
html body button:not(@NOT@):active:not(:disabled){transform:none;box-shadow:inset 0 2px 6px rgba(0,20,60,.25)}
html body button.ghost:not(@NOT@){color:#EAF2FB;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 4px 14px rgba(0,0,0,.22)}
html body button.ghost:not(@NOT@):hover:not(:disabled){background:rgba(255,255,255,.13)}
html body input[type=file]:not(@NOT@)::file-selector-button{padding:6px 16px;margin-right:12px;cursor:pointer}
html body :is(.seg,.viewtabs,.dseg):not(@NOT@){gap:4px;padding:4px;border-radius:999px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12)}
html body :is(.seg,.viewtabs,.dseg):not(@NOT@) button{margin:0;color:#EAF2FB;border:0;background:transparent;box-shadow:none}
html body :is(.seg,.viewtabs,.dseg):not(@NOT@) button:is([aria-selected=true],[aria-pressed=true],.on,.active){color:#06132B;background:linear-gradient(180deg,#fff,#D6E8F8);box-shadow:0 4px 12px rgba(0,0,0,.25)}
html body .step:not(@NOT@){border-radius:50%;color:#06132B;background:linear-gradient(180deg,#fff,#CFE4F7);box-shadow:inset 0 1px 0 #fff,0 3px 8px rgba(0,0,0,.3)}
html body :is(button,select,input,textarea):not(@NOT@):focus-visible{outline:2px solid #8CC4F0;outline-offset:2px}
html body a:not(@NOT@){color:#9FD0F7}`;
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
function names(h){var n={},m,r,a=new RegExp(':root[^{]*[{]([^}]*)[}]','g'),b;
  BASE.forEach(function(v){n[v]=1});
  while((m=a.exec(h))){b=new RegExp('--([A-Za-z0-9-]+)[ ]*:','g');while((r=b.exec(m[1])))if(r[1].indexOf('o-')!==0)n[r[1]]=1}
  return Object.keys(n).sort()}
function css(h){if(home)return HOME;var v=names(h);
  return T.split('@CAPTURE@').join(v.map(function(x){return '--o-'+x+':var(--'+x+')'}).join(';'))
   .split('@RESTORE@').join(v.map(function(x){return '--'+x+':var(--o-'+x+')'}).join(';'))
   .split('@NOT@').join(':is('+keep+'),:is('+keep+') *').split('@KEEP@').join(keep)}
fetch(SRC+location.search,{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.text()})
.then(function(h){var tag='<style id="glass-skin">'+css(h)+'</style>',i=h.lastIndexOf('</body>');
  h=i>=0?h.slice(0,i)+tag+h.slice(i):h+tag;
  document.open();document.write(h);document.close();
  if(location.hash)setTimeout(function(){var e=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(e)e.scrollIntoView()},300)})
.catch(function(){location.replace(SRC+location.search+location.hash)});
})();
