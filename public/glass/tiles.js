/* JARVIS status tiles (v1, Nov 2026).
   Reads the flag list a report already draws (ul.flist) and shows one tile per flagged
   athlete, colored by flag, with a ring gauge per metric: this period as a % of own normal.
   Clicking a tile opens that athlete the same way the flag list does. Read-only: it never
   changes the report's own data or output. */
(function(){
var CSS=`.jv-tiles{margin:0 0 16px;border:1px solid rgba(255,255,255,.08);border-radius:6px;background:#1F2226;color:#E8EAED;font-family:"Source Sans 3","Segoe UI",system-ui,sans-serif}
.jv-tiles>header{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:10px 16px;background:#272A2F;border-bottom:1px solid rgba(255,255,255,.07);border-radius:6px 6px 0 0}
.jv-tiles>header h4{margin:0;font-size:14px;line-height:20px;font-weight:600;color:#F3F4F6;text-transform:none;letter-spacing:0}
.jv-tiles>header span{font-size:12px;color:#A3A9B1}
.jv-tgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(232px,1fr));gap:8px;padding:12px}
.jv-tile{display:flex;flex-direction:column;gap:10px;min-height:132px;padding:12px;border:0;border-radius:4px;text-align:left;font:inherit;color:#F3F4F6;cursor:pointer;transition:filter .15s ease}
.jv-tile:hover{filter:brightness(1.12)}
.jv-tile:focus-visible{outline:2px solid #68ACE5;outline-offset:2px}
.jv-tile.red{background:#6B2427}.jv-tile.amber{background:#6A4813}.jv-tile.speed{background:#1F3A57}.jv-tile.other{background:#2C3036}
.jv-th{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.jv-th b{font-size:15px;line-height:20px;font-weight:600}
.jv-th small{font-size:12px;color:rgba(243,244,246,.75)}
.jv-tag{font:11px/16px "JetBrains Mono",ui-monospace,monospace;color:rgba(243,244,246,.85)}
.jv-rings{display:flex;gap:12px}
.jv-ring{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:56px}
.jv-ring svg{width:48px;height:48px;transform:rotate(-90deg)}
.jv-ring .bg{stroke:rgba(255,255,255,.18)}.jv-ring .fg{stroke:#F3F4F6}
.jv-ring .pct{margin-top:-36px;height:24px;font:500 12px/24px "JetBrains Mono",ui-monospace,monospace;font-variant-numeric:tabular-nums}
.jv-ring .lab{margin-top:12px;font-size:12px;line-height:16px;color:rgba(243,244,246,.8)}
.jv-note{font-size:12px;line-height:16px;color:rgba(243,244,246,.8)}
html body .jv-tiles *{text-transform:none!important;letter-spacing:0!important}
html body .jv-tiles .jv-tile{font-family:"Source Sans 3","Segoe UI",system-ui,sans-serif}
@media print{.jv-tiles{display:none!important}}`;
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function num(s){return parseFloat(String(s).replace(/,/g,'').replace(/\u2212/g,'-'))}
function ring(label,cur,norm){
  var pct=norm>0?Math.round(cur/norm*100):NaN,C=2*Math.PI*20,f=isNaN(pct)?0:Math.min(pct,100)/100;
  return '<span class="jv-ring" title="'+esc(label)+': '+cur.toLocaleString()+' vs '+norm.toLocaleString()+' normal"><svg viewBox="0 0 48 48" aria-hidden="true"><circle class="bg" cx="24" cy="24" r="20" fill="none" stroke-width="4"/><circle class="fg" cx="24" cy="24" r="20" fill="none" stroke-width="4" stroke-linecap="round" stroke-dasharray="'+(C*f).toFixed(1)+' '+C.toFixed(1)+'"/></svg><span class="pct">'+(isNaN(pct)?'–':pct+'%')+'</span><span class="lab">'+esc(label)+'</span></span>';
}
function parse(li){
  var btn=li.querySelector('.alink,[data-ath]'),fl=li.querySelector('.fl'),pos=li.querySelector('.mut');
  if(!btn||!fl)return null;
  var cls=fl.className,kind=/\bred\b/.test(cls)?'red':/\bamber\b/.test(cls)?'amber':/\bspeed\b/.test(cls)?'speed':'other';
  var txt=(li.querySelector('small:not(.rec)')||{}).textContent||'',m,re=/([A-Za-z][A-Za-z .\/]*?) ([\d,.]+) vs ([\d,.]+) normal/g,rs=[];
  while((m=re.exec(txt))&&rs.length<3)rs.push([m[1].trim(),num(m[2]),num(m[3])]);
  return {name:(btn.dataset.ath||btn.textContent).trim(),pos:pos?pos.textContent.trim():'',kind:kind,flag:fl.textContent.replace(/[▲▼]/g,'').trim(),rings:rs,note:rs.length?'':txt,btn:btn};
}
function render(list){
  var rows=[].slice.call(list.children).map(parse).filter(Boolean),host=list.closest('.dcard,section,.card')||list.parentElement;
  var box=list.__jvTiles;
  if(!rows.length){if(box)box.hidden=true;return}
  if(!box){box=document.createElement('section');box.className='jv-tiles';box.setAttribute('aria-label','Status tiles');
    var row=host.parentElement&&getComputedStyle(host.parentElement).display.indexOf('grid')>=0?host.parentElement:host;
    row.parentElement.insertBefore(box,row);list.__jvTiles=box}
  box.hidden=false;
  var n={red:0,amber:0,speed:0,other:0};rows.forEach(function(r){n[r.kind]++});
  box.innerHTML='<header><h4>Status</h4><span>'+rows.length+' flagged · '+[n.red&&n.red+' red',n.amber&&n.amber+' amber',n.speed&&n.speed+' speed',n.other&&n.other+' other'].filter(Boolean).join(' · ')+' · ring = this period as % of own normal</span></header><div class="jv-tgrid"></div>';
  var g=box.querySelector('.jv-tgrid');
  rows.forEach(function(r){var b=document.createElement('button');b.type='button';b.className='jv-tile '+r.kind;
    b.innerHTML='<span class="jv-th"><b>'+esc(r.name)+'</b><small>'+esc(r.pos)+'</small></span><span class="jv-tag">'+esc(r.flag)+'</span>'
      +(r.rings.length?'<span class="jv-rings">'+r.rings.map(function(x){return ring(x[0],x[1],x[2])}).join('')+'</span>':'<span class="jv-note">'+esc(r.note)+'</span>');
    b.addEventListener('click',function(){r.btn.click()});g.appendChild(b)});
}
/* Eccentric & Braking style: athlete table with z-scored columns and flag pills */
function zring(label,z){
  var C=2*Math.PI*20,f=isNaN(z)?0:Math.max(0,Math.min(1,(z+3)/6));
  return '<span class="jv-ring" title="'+esc(label)+': z '+(isNaN(z)?'–':(z>0?'+':'')+z.toFixed(2))+'"><svg viewBox="0 0 48 48" aria-hidden="true"><circle class="bg" cx="24" cy="24" r="20" fill="none" stroke-width="4"/><circle class="fg" cx="24" cy="24" r="20" fill="none" stroke-width="4" stroke-linecap="round" stroke-dasharray="'+(C*f).toFixed(1)+' '+C.toFixed(1)+'"/></svg><span class="pct">'+(isNaN(z)?'–':(z>0?'+':'')+z.toFixed(1))+'</span><span class="lab">'+esc(label)+'</span></span>';
}
function ztable(t){
  var hs=[].slice.call(t.tHead.rows[0].cells).map(function(c){return (c.childNodes[0]||{}).textContent||''});
  var iCap=hs.indexOf('Capacity'),iOut=hs.indexOf('Output z'),iFl=hs.indexOf('Flags'),iF=hs.findIndex(function(h){return /peak force/i.test(h)});
  if(iCap<0||iFl<0)return;
  var rows=[].slice.call(t.tBodies[0].rows).map(function(r){
    var c=r.cells,btn=c[0].querySelector('.alink,[data-ath]'),pills=[].slice.call(c[iFl].querySelectorAll('.pill'));
    var kind=pills.some(function(p){return /\bred\b/.test(p.className)})?'red':pills.some(function(p){return /\bamber\b/.test(p.className)})?'amber':null;
    if(!btn||!kind)return null;
    var cap=num((c[iCap].querySelector('.ts')||{}).textContent),out=iOut>=0?num(c[iOut].textContent):NaN,
        pf=iF>=0?num(((c[iF].getAttribute('title')||'').match(/[-+−]?[\d.]+/)||[''])[0].replace('−','-')):NaN;
    return {name:btn.textContent.trim(),pos:(c[iCap].querySelector('.pill')||{}).textContent+' capacity',kind:kind,
      flag:pills.map(function(p){return p.textContent.trim()}).join(' · '),btn:btn,
      html:zring('Capacity',cap)+(isNaN(out)?'':zring('Output',out))+(isNaN(pf)?'':zring('Peak force',pf))};
  }).filter(Boolean).sort(function(a,b){return (a.kind==='red'?0:1)-(b.kind==='red'?0:1)});
  var box=document.querySelector('.jv-tiles[data-src=z]'),anchor=(t.closest('#view')||document).querySelector('.tiles');
  if(!rows.length){if(box)box.hidden=true;return}
  if(!box){box=document.createElement('section');box.className='jv-tiles';box.setAttribute('aria-label','Status tiles');box.dataset.src='z';
    if(anchor)anchor.insertAdjacentElement('afterend',box);else t.parentElement.insertBefore(box,t)}
  box.hidden=false;
  var nr=rows.filter(function(r){return r.kind==='red'}).length;
  box.innerHTML='<header><h4>Status</h4><span>'+rows.length+' flagged · '+nr+' red · '+(rows.length-nr)+' amber · ring = z-score vs the session group, −3 to +3</span></header><div class="jv-tgrid"></div>';
  var g=box.querySelector('.jv-tgrid');
  rows.forEach(function(r){var b=document.createElement('button');b.type='button';b.className='jv-tile '+r.kind;
    b.innerHTML='<span class="jv-th"><b>'+esc(r.name)+'</b><small>'+esc(r.pos)+'</small></span><span class="jv-tag">'+esc(r.flag)+'</span><span class="jv-rings">'+r.html+'</span>';
    b.addEventListener('click',function(){r.btn.click()});g.appendChild(b)});
}
/* Performance Data style: athlete cards (article.o4ath.red / .amber) already on the page */
var o4sig='';
function o4cards(){
  var host=document.querySelector('.o4aths');
  var arts=host?[].slice.call(host.querySelectorAll('article.o4ath.red,article.o4ath.amber')):[];
  var sig=arts.map(function(a){return a.className+'|'+a.textContent.length}).join(';');
  if(sig===o4sig&&(!host||document.querySelector('.jv-tiles[data-src=o4]')))return;o4sig=sig;
  var old=document.querySelector('.jv-tiles[data-src=o4]');
  if(!host||!arts.length){if(old)old.remove();return}
  var rows=arts.map(function(a){
    var btn=a.querySelector('[data-ath]');if(!btn)return null;
    var meta=(a.querySelector('header .mut')||{}).textContent||'',rings=[];
    [].slice.call(a.querySelectorAll('.o4row')).forEach(function(r){
      var ch=r.querySelector('span.sm'),lab=r.querySelector('span');if(!ch||!lab)return;
      var m=ch.textContent.trim().replace('−','-').match(/^([+-]?\d+)%$/);if(!m)return;
      rings.push({l:lab.textContent.trim(),p:100+parseInt(m[1],10),hot:/redtx|ambtx/.test(ch.className)});
    });
    rings.sort(function(x,y){return y.hot-x.hot});
    return {name:btn.textContent.trim(),pos:meta.split('·')[0].trim(),kind:/\bred\b/.test(a.className)?'red':'amber',flag:meta.split('·').slice(1).join('·').trim(),btn:btn,rings:rings.slice(0,3)};
  }).filter(Boolean).sort(function(a,b){return (a.kind==='red'?0:1)-(b.kind==='red'?0:1)});
  var box=old||document.createElement('section');
  if(!old){box.className='jv-tiles';box.setAttribute('aria-label','Status tiles');box.dataset.src='o4';var card=host.closest('section,.card,article:not(.o4ath)')||host;card.parentElement.insertBefore(box,card)}
  var nr=rows.filter(function(r){return r.kind==='red'}).length;
  box.innerHTML='<header><h4>Status</h4><span>'+rows.length+' flagged · '+nr+' red · '+(rows.length-nr)+' yellow · ring = today as % of own baseline for the day code</span></header><div class="jv-tgrid"></div>';
  var g=box.querySelector('.jv-tgrid');
  rows.forEach(function(r){var b=document.createElement('button');b.type='button';b.className='jv-tile '+r.kind;
    b.innerHTML='<span class="jv-th"><b>'+esc(r.name)+'</b><small>'+esc(r.pos)+'</small></span><span class="jv-tag">'+esc(r.flag)+'</span><span class="jv-rings">'+r.rings.map(function(x){return ring(x.l,x.p,100)}).join('')+'</span>';
    b.addEventListener('click',function(){r.btn.click()});g.appendChild(b)});
}
function scan(){try{scan0()}catch(e){}try{o4cards()}catch(e){}}
function scan0(){
  document.querySelectorAll('table').forEach(function(t){
    if(t.__jvObs||!t.tHead||!t.tBodies[0]||!/Capacity/.test(t.tHead.textContent)||!/Flags/.test(t.tHead.textContent))return;
    ztable(t);
    t.__jvObs=new MutationObserver(function(){clearTimeout(t.__jvT);t.__jvT=setTimeout(function(){ztable(t)},80)});
    t.__jvObs.observe(t,{childList:true,subtree:true});
  });
  document.querySelectorAll('ul.flist').forEach(function(l){
    if(l.__jvObs)return;render(l);
    l.__jvObs=new MutationObserver(function(){clearTimeout(l.__jvT);l.__jvT=setTimeout(function(){render(l)},60)});
    l.__jvObs.observe(l,{childList:true,subtree:true,characterData:true});
  });
}
if(!document.getElementById('jv-tiles-css')){var s=document.createElement('style');s.id='jv-tiles-css';s.textContent=CSS;document.head.appendChild(s)}
scan();
new MutationObserver(function(){clearTimeout(window.__jvScan);window.__jvScan=setTimeout(scan,120)}).observe(document.body,{childList:true,subtree:true});
})();
