/* Progress Outline timeline (v1, Nov 2026).
   Plain-JS port of the Originkit "Scroll Progress Outline": an outline whose arrow
   rides the connecting path. Usage: <div data-timeline="daily"></div> plus
   <script src="/timeline/data.js"></script><script src="/timeline/timeline.js" defer></script>.
   Two ways to use it: Walkthrough (autoplay steps down the outline on its own) and
   Step mode (click or arrow-key a row to park the arrow and read that step).
   Wording lives in /timeline/data.js. Fixed code: no network calls, nothing stored. */
(function(){
"use strict";
var A={rowGap:46,indent:26,textGap:24,headGap:40,stub:20,bend:12,node:10,line:2,dash:5,dashGap:5,
  arrowW:16,arrowL:19,notch:.18,smoothMs:220,turnMs:70,stepMs:2600,rest:.62,holdEnd:1.2};
var C={text:[157,177,201],passed:[118,142,170],active:[255,255,255],line:"#8CC4F0",dashCol:"rgba(255,255,255,.22)",bg:"#0E1F3B",arrow:"#EAF2FB"};
var clamp=function(v,lo,hi){lo=lo==null?0:lo;hi=hi==null?1:hi;return v<lo?lo:v>hi?hi:v};
var easeIO=function(t){var x=clamp(t);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
var easeOut=function(t){return 1-Math.pow(1-clamp(t),3)};
var mix=function(a,b,t){t=clamp(t);return "rgb("+[0,1,2].map(function(i){return Math.round(a[i]+(b[i]-a[i])*t)}).join(",")+")"};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var reduced=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;

var CSS=".tlw{margin:28px 0 8px;border-radius:24px;padding:18px 20px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px)}"+
".tlw-h{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px 16px;margin-bottom:6px}"+
".tlw-h h3{margin:0;font-size:17px;font-weight:600;color:#fff}.tlw-h p{margin:2px 0 0;color:#9DB1C9;font-size:13.5px;max-width:640px}"+
".tlw-ctl{display:flex;gap:6px;align-items:center}.tlw-ctl button{font:600 11px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;padding:8px 14px;border-radius:999px;color:#CFE4F7;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16)}"+
".tlw-ctl button[aria-pressed=true]{color:#06132B;background:linear-gradient(180deg,#fff,#D6E8F8);border-color:#fff}.tlw-ctl button:focus-visible,.tlw-row:focus-visible{outline:2px solid #8CC4F0;outline-offset:2px}"+
".tlw-b{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:18px;align-items:start}@media(max-width:820px){.tlw-b{grid-template-columns:1fr}}"+
".tlw-o{position:relative;min-width:0}.tlw-o svg{position:absolute;left:0;top:0;pointer-events:none;overflow:visible}"+
".tlw-row{position:absolute;transform:translateY(-50%);background:none;border:0;padding:4px 6px;margin-left:-6px;border-radius:8px;font:inherit;font-size:14.5px;line-height:1.25;text-align:left;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#9DB1C9}"+
".tlw-row[data-l='0']{font-weight:600}.tlw-row:hover{background:rgba(255,255,255,.06)}"+
".tlw-d{border-radius:18px;padding:16px 18px;background:rgba(4,12,28,.42);border:1px solid rgba(255,255,255,.12);min-height:180px}"+
".tlw-d .k{font:500 10.5px/1.4 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#8CC4F0}"+
".tlw-d h4{margin:4px 0 10px;font-size:17px;color:#fff;font-weight:600}.tlw-d p{margin:0 0 12px;color:#C9D8EA;font-size:14px}"+
".tlw-d dl{display:grid;grid-template-columns:70px 1fr;gap:4px 10px;margin:0 0 12px;font-size:13.5px}.tlw-d dt{font:500 10.5px/1.9 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.12em;text-transform:uppercase;color:#9DB1C9}.tlw-d dd{margin:0;color:#E3EEF9}"+
".tlw-d a{font:600 11px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.12em;text-transform:uppercase;color:#06132B;background:linear-gradient(180deg,#fff,#D6E8F8);padding:8px 14px;border-radius:999px;text-decoration:none;display:inline-block}"+
".tlw-f{margin-top:10px;font:500 10.5px/1.5 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.1em;text-transform:uppercase;color:#7189A8}";

function parse(items){return items.map(function(it){var m=String(it.t).match(/^\s*(-*)\s*(.*)$/);return{title:m[2],level:Math.min(3,m[1].length),it:it}})}

function geo(rows,W){
  var N=rows.length,ox=10,oy=A.headGap,nodes=rows.map(function(r,i){return{x:ox+r.level*A.indent,y:oy+i*A.rowGap}}),pts=[],idx=[];
  if(N){pts.push({x:nodes[0].x,y:nodes[0].y-A.stub});pts.push(nodes[0]);idx.push(1);
    for(var i=1;i<N;i++){var a=nodes[i-1],b=nodes[i];
      if(Math.abs(b.x-a.x)>.5){var bi=Math.min(A.bend,(b.y-a.y)*.45);pts.push({x:a.x,y:a.y+bi});pts.push({x:b.x,y:b.y-bi})}
      pts.push(b);idx.push(pts.length-1)}}
  var cum=[0];for(var j=1;j<pts.length;j++)cum.push(cum[j-1]+Math.hypot(pts[j].x-pts[j-1].x,pts[j].y-pts[j-1].y));
  return{N:N,W:W,H:oy+Math.max(0,N-1)*A.rowGap+28,nodes:nodes,pts:pts,cum:cum,nodeLen:idx.map(function(j){return cum[j]}),total:cum[cum.length-1]||0,
    d:pts.map(function(p,j){return(j?"L":"M")+p.x.toFixed(1)+" "+p.y.toFixed(1)}).join(" ")};
}
function pointAt(g,s){if(!g.pts.length)return{x:0,y:0};var v=clamp(s,0,g.total);
  for(var j=1;j<g.pts.length;j++){if(v<=g.cum[j]||j===g.pts.length-1){var seg=g.cum[j]-g.cum[j-1],f=seg>1e-6?clamp((v-g.cum[j-1])/seg):0,a=g.pts[j-1],b=g.pts[j];return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f}}}
  return g.pts[g.pts.length-1]}
function tangent(g,s,e){var a=pointAt(g,Math.max(0,s-e)),b=pointAt(g,Math.min(g.total,s+e)),tx=b.x-a.x,ty=b.y-a.y;return Math.hypot(tx,ty)<1e-6?0:Math.atan2(-tx,ty)}
function hToS(g,h){if(!g.N)return 0;var M=g.N-1,hh=clamp(h,0,M),i=Math.min(M,Math.floor(hh));if(i>=M)return g.nodeLen[M];return g.nodeLen[i]+(hh-i)*(g.nodeLen[i+1]-g.nodeLen[i])}
function demoH(t,M){if(M<=0)return 0;var step=A.stepMs/1000,down=(M+A.holdEnd)*step,back=1.4,cyc=down+back,tt=((t%cyc)+cyc)%cyc;
  if(tt<down){var u=tt/step;if(u>=M)return M;var seg=Math.floor(u),f=u-seg;return seg+(f<A.rest?0:easeIO((f-A.rest)/(1-A.rest)))}
  return M*(1-easeOut((tt-down)/back))}
function demoTAt(h){return(A.stepMs/1000)*Math.round(h)}

function mount(host,def){
  var rows=parse(def.items),N=rows.length,M=N-1;if(!N)return;
  host.classList.add("tlw");host.setAttribute("role","region");host.setAttribute("aria-label",def.title);
  host.innerHTML='<div class="tlw-h"><div><h3>'+esc(def.title)+'</h3><p>'+esc(def.lede||"")+'</p></div>'+
    '<div class="tlw-ctl"><button type="button" data-m="walk" aria-pressed="true">Walkthrough</button><button type="button" data-m="step" aria-pressed="false">Step mode</button></div></div>'+
    '<div class="tlw-b"><div class="tlw-o"><svg aria-hidden="true"><g class="hd"></g><path class="ds" fill="none"/><path class="sl" fill="none"/><g class="nd"></g><polygon class="ar"/></svg></div>'+
    '<div class="tlw-d" aria-live="polite"></div></div>'+
    (def.foot?'<div class="tlw-f">'+esc(def.foot)+'</div>':'');
  var box=host.querySelector(".tlw-o"),svg=box.querySelector("svg"),ds=svg.querySelector(".ds"),sl=svg.querySelector(".sl"),
      nd=svg.querySelector(".nd"),ar=svg.querySelector(".ar"),hd=svg.querySelector(".hd"),detail=host.querySelector(".tlw-d"),
      btns=[].slice.call(host.querySelectorAll(".tlw-ctl button")),NS="http://www.w3.org/2000/svg";
  var labels=rows.map(function(r,i){var b=document.createElement("button");b.type="button";b.className="tlw-row";b.dataset.l=r.level;b.textContent=r.title;
    b.addEventListener("click",function(){park(i)});
    b.addEventListener("keydown",function(e){var k=e.key,j=k==="ArrowDown"?i+1:k==="ArrowUp"?i-1:k==="Home"?0:k==="End"?M:-1;
      if(j>=0&&j<=M){e.preventDefault();park(j);labels[j].focus()}});
    box.appendChild(b);return b});
  var circles=rows.map(function(){var c=document.createElementNS(NS,"circle");nd.appendChild(c);return c});
  var g,S={h:0,last:0,angle:null,up:false,lit:rows.map(function(){return 0}),demoT:0,manual:0,mode:"walk",cur:-1,vis:true};

  function layout(){
    g=geo(rows,box.clientWidth||600);box.style.height=g.H+"px";svg.setAttribute("width",g.W);svg.setAttribute("height",g.H);
    ds.setAttribute("d",g.d);ds.setAttribute("stroke",C.dashCol);ds.setAttribute("stroke-width","1.5");ds.setAttribute("stroke-dasharray",A.dash+" "+A.dashGap);
    sl.setAttribute("d",g.d);sl.setAttribute("stroke",C.line);sl.setAttribute("stroke-width",A.line);
    var x=g.nodes[0].x-8,y=g.nodes[0].y-A.stub-12;
    hd.innerHTML='<line x1="'+x+'" y1="'+(y-5)+'" x2="'+(x+16)+'" y2="'+(y-5)+'"/><line x1="'+x+'" y1="'+y+'" x2="'+(x+11)+'" y2="'+y+'"/><line x1="'+x+'" y1="'+(y+5)+'" x2="'+(x+16)+'" y2="'+(y+5)+'"/>';
    hd.setAttribute("stroke","#9DB1C9");hd.setAttribute("stroke-width","1.5");hd.setAttribute("stroke-linecap","round");
    g.nodes.forEach(function(n,i){var c=circles[i];c.setAttribute("cx",n.x);c.setAttribute("cy",n.y);c.setAttribute("r",A.node/2);c.setAttribute("stroke",C.line);c.setAttribute("stroke-width","1.5");
      var b=labels[i];b.style.left=(n.x+A.textGap)+"px";b.style.top=n.y+"px";b.style.maxWidth=Math.max(80,g.W-n.x-A.textGap-4)+"px"});
    var AW=A.arrowW,AL=A.arrowL,no=A.notch*AL;
    ar.setAttribute("points","0,"+(AL*.5)+" "+(AW/2)+","+(-AL*.5)+" 0,"+(-AL*.5+no)+" "+(-AW/2)+","+(-AL*.5));ar.setAttribute("fill",C.arrow);
    paint(0,true)}

  function show(i){if(i===S.cur)return;S.cur=i;var it=rows[i].it,h='<div class="k">Step '+(i+1)+' of '+N+(it.phase?' · '+esc(it.phase):'')+'</div><h4>'+esc(rows[i].title)+'</h4>';
    if(it.d)h+='<p>'+esc(it.d)+'</p>';
    if(it.when||it.who||it.out){h+='<dl>';if(it.when)h+='<dt>When</dt><dd>'+esc(it.when)+'</dd>';if(it.who)h+='<dt>Who</dt><dd>'+esc(it.who)+'</dd>';if(it.out)h+='<dt>Output</dt><dd>'+esc(it.out)+'</dd>';h+='</dl>'}
    if(it.href)h+='<a href="'+esc(it.href)+'">'+esc(it.tool||"Open tool")+' →</a>';
    detail.innerHTML=h;labels.forEach(function(b,j){b.setAttribute("aria-current",j===i?"step":"false")})}

  function setMode(m){S.mode=m;btns.forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.m===m))});
    if(m==="walk")S.demoT=demoTAt(S.h);else S.manual=Math.round(S.h)}
  btns.forEach(function(b){b.addEventListener("click",function(){setMode(b.dataset.m);if(!raf&&S.vis)start()})});
  function park(i){S.manual=i;if(S.mode!=="step")setMode("step");S.manual=i;if(reduced)paint(0,true);else if(!raf&&S.vis)start()}

  function paint(dt,snap){
    var target=S.mode==="walk"&&!reduced?demoH(S.demoT,M):S.manual;
    if(S.mode==="walk"&&reduced)target=S.manual;
    var tau=A.smoothMs/1000;S.h=snap||reduced?target:S.h+(target-S.h)*(1-Math.exp(-dt/tau));S.h=clamp(S.h,0,M);
    var dh=S.h-S.last;S.last=S.h;if(Math.abs(dh)>1e-4)S.up=dh<0;
    var s=hToS(g,S.h),p=pointAt(g,s),ang=tangent(g,s,5)+(S.up?Math.PI:0);
    if(S.angle==null||snap||reduced)S.angle=ang;else{var d=ang-S.angle;d=((((d+Math.PI)%(2*Math.PI))+2*Math.PI)%(2*Math.PI))-Math.PI;S.angle+=d*(1-Math.exp(-dt/(A.turnMs/1000)))}
    ar.setAttribute("transform","translate("+p.x.toFixed(1)+" "+p.y.toFixed(1)+") rotate("+(S.angle*180/Math.PI).toFixed(1)+")");
    sl.setAttribute("stroke-dasharray",s.toFixed(1)+" "+(g.total+100).toFixed(0));
    var cur=0;for(var i=0;i<N;i++)if(g.nodeLen[i]<=s+2)cur=i;
    var kf=snap||reduced?1:1-Math.exp(-dt/.06);
    for(i=0;i<N;i++){var t=i===cur?1:0;S.lit[i]+=(t-S.lit[i])*kf;labels[i].style.color=mix(i<cur?C.passed:C.text,C.active,S.lit[i]);
      circles[i].setAttribute("fill",g.nodeLen[i]<=s+.5?C.line:C.bg)}
    show(cur)}

  var raf=0,last=-1;
  function tick(now){if(!S.vis){raf=0;return}raf=requestAnimationFrame(tick);var dt=last<0?0:Math.min((now-last)/1000,.05);last=now;
    if(S.mode==="walk"&&!reduced)S.demoT+=dt;paint(dt,false)}
  function start(){last=-1;raf=requestAnimationFrame(tick)}
  layout();
  if(window.ResizeObserver)new ResizeObserver(function(){var w=box.clientWidth;if(g&&Math.abs(w-g.W)>1)layout()}).observe(box);
  if(reduced){setMode("step");paint(0,true);return}
  if(window.IntersectionObserver)new IntersectionObserver(function(e){S.vis=e[0].isIntersecting;if(S.vis&&!raf)start()}).observe(host);
  start();
}

function boot(){var D=window.TIMELINES||{};if(!document.getElementById("tlw-css")){var st=document.createElement("style");st.id="tlw-css";st.textContent=CSS;document.head.appendChild(st)}
  [].forEach.call(document.querySelectorAll("[data-timeline]"),function(el){var def=D[el.getAttribute("data-timeline")];if(def)mount(el,def)})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
