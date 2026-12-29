/* ===== From the journals · 2026 (sample demos, fixed code, no AI calls) ===== */
(function(){
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gauss(r){var u=1-r(),v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
function setupH(cv,h){var dpr=Math.min(window.devicePixelRatio||1,2),w=cv.clientWidth;cv.width=w*dpr;cv.height=h*dpr;cv.style.height=h+'px';var c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);return {c:c,w:w,h:h}}
var MONO='500 11px "Geist Mono",ui-monospace,monospace';
function wm(c,x,y,al){c.save();c.font='500 10px "Geist Mono",ui-monospace,monospace';c.fillStyle='rgba(242,179,107,.9)';c.textAlign=al||'left';c.fillText('SAMPLE DATA',x,y);c.restore()}
function chips(id,arr){document.getElementById(id).innerHTML=arr.map(function(t){return '<span class="chip">'+t+'</span>'}).join('')}
function txt(c,s,x,y,al,col,font){c.font=font||MONO;c.fillStyle=col||'#8B93A0';c.textAlign=al||'left';c.fillText(s,x,y)}
function box(c,x,y,w,h){c.strokeStyle='#22262D';c.lineWidth=1;c.strokeRect(x+.5,y+.5,w,h)}
function solve(A,b){var n=b.length,M=A.map(function(r,i){return r.concat([b[i]])});
 for(var i=0;i<n;i++){var p=i;for(var k=i+1;k<n;k++)if(Math.abs(M[k][i])>Math.abs(M[p][i]))p=k;var t=M[i];M[i]=M[p];M[p]=t;var d=M[i][i]||1e-12;
  for(k=i+1;k<n;k++){var f=M[k][i]/d;for(var j=i;j<=n;j++)M[k][j]-=f*M[i][j]}}
 var x=new Array(n);for(i=n-1;i>=0;i--){var s=M[i][n];for(j=i+1;j<n;j++)s-=M[i][j]*x[j];x[i]=s/(M[i][i]||1e-12)}return x}
function erf(x){var s=x<0?-1:1;x=Math.abs(x);var t=1/(1+.3275911*x),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return s*y}
function Phi(x){return .5*(1+erf(x/Math.SQRT2))}
function pct(v){return Math.round(v*100)+'%'}
function on(id,ev,f){document.getElementById(id).addEventListener(ev,f)}

/* ---------- 1. Leap-point sampler ---------- */
var LP=(function(){
 var MU=[[-3,-3],[3,-2.4],[-2.6,3],[3.1,3.2]],WT=[.34,.26,.2,.2],S=.6,S2=S*S,LIM=6,EXF=90;
 function pi(x,y){var s=0;for(var k=0;k<4;k++){var dx=x-MU[k][0],dy=y-MU[k][1];s+=WT[k]*Math.exp(-(dx*dx+dy*dy)/(2*S2))}return s+1e-300}
 function glog(x,y){var s=0,gx=0,gy=0;for(var k=0;k<4;k++){var dx=x-MU[k][0],dy=y-MU[k][1],e=WT[k]*Math.exp(-(dx*dx+dy*dy)/(2*S2));s+=e;gx-=e*dx/S2;gy-=e*dy/S2}s+=1e-300;return [gx/s,gy/s]}
 function near(x,y,arr){var b=0,bd=1e9;arr.forEach(function(m,i){var d=(x-m[0])*(x-m[0])+(y-m[1])*(y-m[1]);if(d<bd){bd=d;b=i}});return b}
 var st={seed:11,playing:!reduce};
 function reset(){var r=rng(st.seed++);st.r=r;st.f=0;
  st.rw={x:-3.2,y:-2.8,smp:[],acc:0,n:0};st.lp={x:-3.2,y:-2.8,smp:[],acc:0,n:0,leaps:0,leapTry:0};st.modes=[];st.phase='explore';
  st.ex=[];for(var i=0;i<16;i++){var px=(r()*2-1)*LIM*.92,py=(r()*2-1)*LIM*.92;st.ex.push({x:px,y:py,tr:[[px,py]]})}}
 function rwStep(ch){var r=st.r,nx=ch.x+.42*gauss(r),ny=ch.y+.42*gauss(r);ch.n++;if(r()<pi(nx,ny)/pi(ch.x,ch.y)){ch.x=nx;ch.y=ny;ch.acc++}ch.smp.push([ch.x,ch.y]);if(ch.smp.length>4000)ch.smp.shift()}
 function lpStep(ch){var r=st.r;if(st.modes.length>1&&r()<.1){ch.leapTry++;var i=near(ch.x,ch.y,st.modes),j=Math.floor(r()*(st.modes.length-1));if(j>=i)j++;
   var nx=ch.x+st.modes[j][0]-st.modes[i][0],ny=ch.y+st.modes[j][1]-st.modes[i][1];if(r()<pi(nx,ny)/pi(ch.x,ch.y)){ch.x=nx;ch.y=ny;ch.leaps++}ch.smp.push([ch.x,ch.y]);if(ch.smp.length>4000)ch.smp.shift()}
  else rwStep(ch)}
 function exploreStep(){var r=st.r,u=st.f/EXF,beta=.04+.96*u,eta=.06;
  st.ex.forEach(function(p){var g=glog(p.x,p.y);p.x+=eta*beta*g[0]+Math.sqrt(2*eta)*gauss(r)*(1-u*.85);p.y+=eta*beta*g[1]+Math.sqrt(2*eta)*gauss(r)*(1-u*.85);
   p.x=Math.max(-LIM,Math.min(LIM,p.x));p.y=Math.max(-LIM,Math.min(LIM,p.y));p.tr.push([p.x,p.y]);if(p.tr.length>40)p.tr.shift()});
  if(st.f>=EXF){var ends=st.ex.map(function(p){var x=p.x,y=p.y;for(var k=0;k<80;k++){var g=glog(x,y);x+=.08*g[0];y+=.08*g[1]}return [x,y]}),M=[];
   ends.forEach(function(e){if(pi(e[0],e[1])<1e-3)return;var hit=M.some(function(m){return Math.hypot(m[0]-e[0],m[1]-e[1])<1.2});if(!hit)M.push(e)});st.modes=M;st.phase='sample'}}
 function tick(){st.f++;for(var k=0;k<5;k++)rwStep(st.rw);if(st.phase==='explore')exploreStep();else for(k=0;k<5;k++)lpStep(st.lp)}
 function occ(ch){var c=[0,0,0,0];ch.smp.forEach(function(s){c[near(s[0],s[1],MU)]++});var t=ch.smp.length||1;return c.map(function(v){return v/t})}
 var heat=null;
 function heatmap(pw,ph){if(heat&&heat.w===pw&&heat.h===ph)return heat.cv;var cv=document.createElement('canvas');cv.width=pw;cv.height=ph;var c=cv.getContext('2d'),im=c.createImageData(pw,ph),mx=pi(MU[0][0],MU[0][1]);
  for(var y=0;y<ph;y++)for(var x=0;x<pw;x++){var X=(x/pw*2-1)*LIM,Y=(1-y/ph*2)*LIM,v=Math.log(pi(X,Y)/mx),t=Math.max(0,Math.min(1,(v+9)/9)),o=(y*pw+x)*4;t=t*t;
   im.data[o]=17+t*(40-17);im.data[o+1]=20+t*(78-20);im.data[o+2]=25+t*(120-25);im.data[o+3]=255}
  c.putImageData(im,0,0);heat={w:pw,h:ph,cv:cv};return cv}
 function draw(){var cv=document.getElementById('cleap'),narrow=cv.clientWidth<640,g=setupH(cv,narrow?700:380),c=g.c,w=g.w,h=g.h;
  var pad=12,barH=46,pw,ph,ox=[],oy=[];
  if(narrow){pw=w-2*pad;ph=(h-2*(barH+34))/2;ox=[pad,pad];oy=[24,24+ph+barH+34]}else{pw=(w-3*pad)/2;ph=h-barH-40;ox=[pad,2*pad+pw];oy=[24,24]}
  var side=Math.min(pw,ph),hm=heatmap(Math.round(side/2),Math.round(side/2));
  [st.rw,st.lp].forEach(function(ch,k){var x0=ox[k]+(pw-side)/2,y0=oy[k];
   function X_(v){return x0+(v/LIM+1)/2*side}function Y_(v){return y0+(1-v/LIM)/2*side}
   c.imageSmoothingEnabled=true;c.drawImage(hm,x0,y0,side,side);box(c,x0,y0,side,side);
   txt(c,k?'LEAP-POINT SAMPLER':'RANDOM-WALK SAMPLER',ox[k]+pw/2,y0-8,'center','#C9D3E0');
   if(k===1&&st.phase==='explore'){st.ex.forEach(function(p){c.strokeStyle='rgba(242,179,107,.55)';c.lineWidth=1;c.beginPath();p.tr.forEach(function(q,i){i?c.lineTo(X_(q[0]),Y_(q[1])):c.moveTo(X_(q[0]),Y_(q[1]))});c.stroke();c.fillStyle='#F2B36B';c.beginPath();c.arc(X_(p.x),Y_(p.y),2.5,0,6.283);c.fill()});
    txt(c,'Exploring · temperature cooling '+Math.round((1-st.f/EXF)*100)+'%',x0+8,y0+side-10,'left','#F2B36B')}
   if(k===1)st.modes.forEach(function(m){c.strokeStyle='#B9A4F5';c.lineWidth=1.5;c.beginPath();c.arc(X_(m[0]),Y_(m[1]),11,0,6.283);c.stroke()});
   var sm=ch.smp,from=Math.max(0,sm.length-600);c.strokeStyle='rgba(104,172,229,.35)';c.lineWidth=1;c.beginPath();for(var i=from;i<sm.length;i++){i>from?c.lineTo(X_(sm[i][0]),Y_(sm[i][1])):c.moveTo(X_(sm[i][0]),Y_(sm[i][1]))}c.stroke();
   if(k===0||st.phase==='sample'){c.fillStyle='#EEF1F5';c.beginPath();c.arc(X_(ch.x),Y_(ch.y),4,0,6.283);c.fill()}
   var o=occ(ch),by=y0+side+14,bw=(side-30)/4;o.forEach(function(v,j){var bx=x0+j*(bw+10),bh=barH-16;c.fillStyle='#1C2027';c.fillRect(bx,by,bw,bh);c.fillStyle=k&&st.phase==='explore'?'#2A2F37':'#68ACE5';c.fillRect(bx,by+bh-v*bh/.5,bw,Math.min(bh,v*bh/.5));
    var ty=by+bh-WT[j]*bh/.5;c.strokeStyle='#EEF1F5';c.lineWidth=2;c.beginPath();c.moveTo(bx,ty);c.lineTo(bx+bw,ty);c.stroke();txt(c,'Peak '+(j+1)+' '+pct(v),bx+bw/2,by+bh+12,'center')})});
  wm(c,w-pad,14,'right');
  var vr=occ(st.rw).filter(function(v){return v>.02}).length,vl=st.phase==='sample'?occ(st.lp).filter(function(v){return v>.02}).length:0;
  chips('sleap',['Steps '+st.rw.n.toLocaleString('en-US'),'Random walk visited '+vr+'/4 peaks','Leap-point visited '+vl+'/4 peaks',st.phase==='explore'?'Exploring…':'Peaks mapped: '+st.modes.length,'Leaps accepted '+(st.lp.leapTry?pct(st.lp.leaps/st.lp.leapTry):'–')])}
 function drawD(){var d=+document.getElementById('leapd').value;document.getElementById('leapdv').textContent=d;var cv=document.getElementById('cleapd'),g=setupH(cv,130),c=g.c,w=g.w,h=g.h,L=44,T=12,W=w-L-16,H=h-T-26;
  function X_(v){return L+(Math.log(v)-Math.log(2))/(Math.log(100)-Math.log(2))*W}var ymax=Math.log10(Math.pow(50,3));function Y_(v){return T+H-Math.log10(Math.max(1,v))/ymax*H}
  [0,1,2,3,4,5].forEach(function(e){if(e>ymax)return;var y=Y_(Math.pow(10,e));c.strokeStyle='#22262D';c.beginPath();c.moveTo(L,y);c.lineTo(L+W,y);c.stroke();txt(c,e?'×'+Math.pow(10,e).toLocaleString('en-US'):'×1',L-6,y+4,'right')});
  [[1,'#68ACE5','Iterations ∝ d'],[3,'#F2B36B','Compute ∝ d³']].forEach(function(s,k){c.strokeStyle=s[1];c.lineWidth=2;c.beginPath();for(var v=2;v<=100;v+=1){var y=Y_(Math.pow(v/2,s[0]));v>2?c.lineTo(X_(v),y):c.moveTo(X_(v),y)}c.stroke();txt(c,s[2],L+8,T+12+k*14,'left',s[1])});
  [2,5,10,20,50,100].forEach(function(v){txt(c,'d='+v,X_(v),h-8,'center')});
  c.strokeStyle='#EEF1F5';c.setLineDash([3,4]);c.beginPath();c.moveTo(X_(d),T);c.lineTo(X_(d),T+H);c.stroke();c.setLineDash([]);
  var it=d/2,cp=Math.pow(d/2,3);chips('sleapd',['Relative to d = 2','~'+(it<10?it.toFixed(1):Math.round(it))+'× iterations','~'+Math.round(cp).toLocaleString('en-US')+'× compute','Double d → 2× iterations, ~8× compute'])}
 var raf=null,vis=true;
 function loop(){raf=null;if(!st.playing||!vis)return;tick();draw();if(st.f<900)raf=requestAnimationFrame(loop);else{st.playing=false;document.getElementById('leappause').textContent='Play'}}
 function start(){if(!raf&&st.playing)raf=requestAnimationFrame(loop)}
 function init(){reset();if(reduce){for(var i=0;i<600;i++)tick()}draw();drawD();start()}
 on('leapgo','click',function(){reset();st.playing=true;document.getElementById('leappause').textContent='Pause';draw();start()});
 on('leappause','click',function(){st.playing=!st.playing;this.textContent=st.playing?'Pause':'Play';if(st.playing&&st.f>=900)reset();start()});
 on('leapd','input',drawD);
 if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis)start()}).observe(document.getElementById('cleap'));
 return {init:init,draw:function(){heat=null;draw();drawD()}}})();

/* ---------- 2. RP-MMD normality check ---------- */
var RP=(function(){
 var r0=rng(404),big=[];for(var i=0;i<3000;i++)big.push([gauss(r0),gauss(r0)]);
 var K=25,C=[];for(i=0;i<K;i++)C.push(big[Math.floor(i*3000/K)].slice());
 for(var it=0;it<40;it++){var sum=C.map(function(){return [0,0,0]});big.forEach(function(p){var b=0,bd=1e9;C.forEach(function(c,j){var d=(p[0]-c[0])*(p[0]-c[0])+(p[1]-c[1])*(p[1]-c[1]);if(d<bd){bd=d;b=j}});sum[b][0]+=p[0];sum[b][1]+=p[1];sum[b][2]++});C=sum.map(function(s,j){return s[2]?[s[0]/s[2],s[1]/s[2]]:C[j]})}
 var RPs=C,N=80,kRR=0;RPs.forEach(function(a){RPs.forEach(function(b){kRR+=kern(a,b)})});kRR/=K*K;
 function kern(a,b){var dx=a[0]-b[0],dy=a[1]-b[1];return Math.exp(-(dx*dx+dy*dy)/2)}
 function draw2(r,a){var X=[];for(var i=0;i<N;i++){var z1=gauss(r),z2=gauss(r);X.push([z1+a*.75*(z1*z1-1),z2+a*.9*(z1*z1-1)+a*.4*z1*z2])}return X}
 function whiten(X){var n=X.length,m=[0,0];X.forEach(function(p){m[0]+=p[0]/n;m[1]+=p[1]/n});var a=0,b=0,d=0;X.forEach(function(p){var u=p[0]-m[0],v=p[1]-m[1];a+=u*u;b+=u*v;d+=v*v});a/=n-1;b/=n-1;d/=n-1;
  var l11=Math.sqrt(a),l21=b/l11,l22=Math.sqrt(Math.max(1e-9,d-l21*l21));return X.map(function(p){var u=(p[0]-m[0])/l11;return [u,(p[1]-m[1]-l21*u)/l22]})}
 function mmd(Z){var n=Z.length,kxx=0,kxr=0;for(var i=0;i<n;i++){for(var j=0;j<n;j++)kxx+=kern(Z[i],Z[j]);for(j=0;j<K;j++)kxr+=kern(Z[i],RPs[j])}return kxx/(n*n)+kRR-2*kxr/(n*K)}
 var rn=rng(99),NULL=[];for(i=0;i<300;i++)NULL.push(mmd(whiten(draw2(rn,0))));NULL.sort(function(a,b){return a-b});var CUT=NULL[Math.floor(.95*NULL.length)];
 var st={seed:5,a:0,pw:null};
 function resample(){st.r=rng(st.seed++);st.Z=whiten(draw2(st.r,st.a));st.m=mmd(st.Z)}
 var pt;function power(){clearTimeout(pt);pt=setTimeout(function(){var r=rng(1234),hit=0,S=120;for(var i=0;i<S;i++)if(mmd(whiten(draw2(r,st.a)))>CUT)hit++;st.pw=hit/S;draw()},140)}
 function draw(){var cv=document.getElementById('crp'),g=setupH(cv,340),c=g.c,w=g.w,h=g.h,side=Math.min(h-40,w*.52),x0=10,y0=22,LIM=3.6;
  function X_(v){return x0+(v/LIM+1)/2*side}function Y_(v){return y0+(1-v/LIM)/2*side}
  c.fillStyle='#111419';c.fillRect(x0,y0,side,side);box(c,x0,y0,side,side);[1,2].forEach(function(rr){c.strokeStyle='#2A2F37';c.setLineDash([3,4]);c.beginPath();c.ellipse(X_(0),Y_(0),rr/LIM*side/2,rr/LIM*side/2,0,0,6.283);c.stroke()});c.setLineDash([]);
  txt(c,'STANDARDIZED SAMPLE',x0+side/2,y0-8,'center','#C9D3E0');
  RPs.forEach(function(p){c.strokeStyle='#B9A4F5';c.lineWidth=1.5;c.beginPath();c.arc(X_(p[0]),Y_(p[1]),5,0,6.283);c.stroke()});
  var bad=st.m>CUT;st.Z.forEach(function(p){c.fillStyle=bad?'rgba(242,179,107,.85)':'rgba(104,172,229,.85)';c.beginPath();c.arc(X_(Math.max(-LIM,Math.min(LIM,p[0]))),Y_(Math.max(-LIM,Math.min(LIM,p[1]))),2.6,0,6.283);c.fill()});
  var L=x0+side+40,W=w-L-14,T=y0+6,H=side-70;if(W<90){L=x0+side+12;W=w-L-8}
  var hi=Math.max(NULL[NULL.length-1],st.m)*1.08,bins=18,cnt=[];for(var i=0;i<bins;i++)cnt[i]=0;NULL.forEach(function(v){cnt[Math.min(bins-1,Math.floor(v/hi*bins))]++});var mc=Math.max.apply(null,cnt);
  txt(c,'IF TRULY NORMAL',L,y0-8,'left','#C9D3E0');
  cnt.forEach(function(n,i){c.fillStyle='rgba(139,147,160,.45)';var bh=n/mc*H;c.fillRect(L+i*W/bins+1,T+H-bh,W/bins-2,bh)});
  var cx=L+CUT/hi*W;c.strokeStyle='#F2B36B';c.setLineDash([4,4]);c.beginPath();c.moveTo(cx,T);c.lineTo(cx,T+H);c.stroke();c.setLineDash([]);txt(c,'95% cutoff',cx+4,T+10,'left','#F2B36B');
  var mx=L+Math.min(1,st.m/hi)*W;c.fillStyle=bad?'#F2B36B':'#68ACE5';c.beginPath();c.moveTo(mx,T+H+2);c.lineTo(mx-6,T+H+12);c.lineTo(mx+6,T+H+12);c.closePath();c.fill();txt(c,'this sample',mx,T+H+26,'center',bad?'#F2B36B':'#68ACE5');
  var py=T+H+44;txt(c,'POWER',L,py,'left','#C9D3E0');txt(c,st.pw==null?'…':pct(st.pw),L+W,py,'right','#EEF1F5');c.fillStyle='#1C2027';c.fillRect(L,py+8,W,12);if(st.pw!=null){c.fillStyle='#68ACE5';c.fillRect(L,py+8,W*st.pw,12)}
  wm(c,w-10,14,'right');
  chips('srp',['MMD² = '+st.m.toFixed(4),'Cutoff '+CUT.toFixed(4),bad?'Looks non-normal':'Consistent with normal','25 representative points','Cutoff set once by simulation for this demo'])}
 on('rpa','input',function(){st.a=+this.value;document.getElementById('rpav').textContent=st.a.toFixed(2);st.seed--;resample();st.pw=null;draw();power()});
 on('rpnew','click',function(){resample();draw()});
 return {init:function(){resample();draw();power()},draw:draw}})();

/* ---------- 3. Robust scalar-on-function regression ---------- */
var RB=(function(){
 var G=60,T=[],Kf=5,n=70;for(var j=0;j<G;j++)T.push(j/(G-1));
 function bTrue(t){return 1.6*Math.sin(Math.PI*t)+.9*Math.sin(2*Math.PI*t)-.7*Math.sin(3*Math.PI*t)}
 function trap(f){var s=0;for(var j=1;j<G;j++)s+=(f[j]+f[j-1])/2*(T[j]-T[j-1]);return s}
 var PHI=[];for(var k=1;k<=Kf;k++)PHI.push(T.map(function(t){return Math.sin(k*Math.PI*t)}));
 var st={seed:3,p:.1};
 function gen(){var r=rng(st.seed++);st.base=[];for(var i=0;i<n;i++){var a=[];for(var k=1;k<=6;k++)a.push(gauss(r)/k);var x=T.map(function(t){return a.reduce(function(s,v,k){return s+v*Math.sin((k+1)*Math.PI*t)},0)+.15});
  st.base.push({x:x,e:.15*gauss(r),u:r(),o:gauss(r)})}}
 function build(){var bad=Math.round(st.p*n),ord=st.base.map(function(b,i){return [b.u,i]}).sort(function(a,b){return a[0]-b[0]}).map(function(a){return a[1]}),isBad=[];ord.forEach(function(i,k){isBad[i]=k<bad});
  st.D=st.base.map(function(b,i){var x=isBad[i]?b.x.map(function(v){return v*2.4}):b.x,yt=trap(b.x.map(function(v,j){return v*bTrue(T[j])}))+b.e,y=isBad[i]?-1.6*yt+1.2+.3*b.o:yt;
   var z=[1].concat(PHI.map(function(ph){return trap(x.map(function(v,j){return v*ph[j]}))}));return {x:x,y:y,z:z,bad:isBad[i]}})}
 function wls(w){var p=Kf+1,A=[],b=[];for(var a=0;a<p;a++){A.push(new Array(p).fill(0));b.push(0)}
  st.D.forEach(function(d,i){for(var a=0;a<p;a++){b[a]+=w[i]*d.z[a]*d.y;for(var c=0;c<p;c++)A[a][c]+=w[i]*d.z[a]*d.z[c]}});for(a=0;a<p;a++)A[a][a]+=1e-8;return solve(A,b)}
 function resid(B){return st.D.map(function(d){return d.y-d.z.reduce(function(s,v,a){return s+v*B[a]},0)})}
 function med(a){var s=a.slice().sort(function(x,y){return x-y}),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2}
 function fit(){var ones=st.D.map(function(){return 1}),LS=wls(ones),B=LS.slice();
  for(var it=0;it<40;it++){var r=resid(B);B=wls(r.map(function(v){return 1/Math.max(Math.abs(v),1e-4)}))}
  var r0=resid(B),s=med(r0.map(Math.abs))/.6745||1e-3,cc=4.685,conv=false,iters=0;
  for(it=0;it<60;it++){iters=it+1;var r=resid(B),w=r.map(function(v){var u=v/(cc*s);return Math.abs(u)<1?Math.pow(1-u*u,2):0});if(w.filter(function(v){return v>0}).length<Kf+2)break;
   var nb=wls(w),ch=Math.max.apply(null,nb.map(function(v,a){return Math.abs(v-B[a])}));B=nb;if(ch<1e-6){conv=true;break}}
  st.LS=LS;st.RB=B;st.conv=conv;st.iters=iters}
 function curve(B){return T.map(function(t,j){return PHI.reduce(function(s,ph,k){return s+B[k+1]*ph[j]},0)})}
 function ise(B){var cv=curve(B);return trap(cv.map(function(v,j){var d=v-bTrue(T[j]);return d*d}))}
 function draw(){var cv=document.getElementById('crob'),g=setupH(cv,340),c=g.c,w=g.w,h=g.h,L=40,W=w-L-14,T1=22,H1=(h-70)*.45,T2=T1+H1+30,H2=h-T2-24;
  function X_(t){return L+t*W}
  var ymx=0;st.D.forEach(function(d){d.x.forEach(function(v){ymx=Math.max(ymx,Math.abs(v))})});ymx*=1.05;function Y1(v){return T1+H1/2-v/ymx*H1/2}
  box(c,L,T1,W,H1);txt(c,'ATHLETE CURVES (predictor)',L,T1-8,'left','#C9D3E0');
  st.D.forEach(function(d){if(d.bad)return;c.strokeStyle='rgba(139,147,160,.3)';c.lineWidth=1;c.beginPath();d.x.forEach(function(v,j){j?c.lineTo(X_(T[j]),Y1(v)):c.moveTo(X_(T[j]),Y1(v))});c.stroke()});
  st.D.forEach(function(d){if(!d.bad)return;c.strokeStyle='rgba(242,179,107,.7)';c.lineWidth=1.2;c.beginPath();d.x.forEach(function(v,j){j?c.lineTo(X_(T[j]),Y1(v)):c.moveTo(X_(T[j]),Y1(v))});c.stroke()});
  var cl=curve(st.LS),cr=curve(st.RB),all=cl.concat(cr).concat(T.map(bTrue)),m2=Math.max(2.6,Math.max.apply(null,all.map(Math.abs))*1.1);if(m2>8)m2=8;function Y2(v){return T2+H2/2-Math.max(-m2,Math.min(m2,v))/m2*H2/2}
  box(c,L,T2,W,H2);txt(c,'WHICH PART OF THE CURVE MATTERS (weight function)',L,T2-8,'left','#C9D3E0');c.strokeStyle='#22262D';c.beginPath();c.moveTo(L,Y2(0));c.lineTo(L+W,Y2(0));c.stroke();txt(c,'0',L-6,Y2(0)+4,'right');
  [[T.map(bTrue),'#EEF1F5',[5,4]],[cl,'#F2B36B',[]],[cr,'#68ACE5',[]]].forEach(function(s){c.strokeStyle=s[1];c.lineWidth=2.2;c.setLineDash(s[2]);c.beginPath();s[0].forEach(function(v,j){j?c.lineTo(X_(T[j]),Y2(v)):c.moveTo(X_(T[j]),Y2(v))});c.stroke()});c.setLineDash([]);
  txt(c,'start of curve',L,h-6,'left');txt(c,'end',L+W,h-6,'right');wm(c,w-14,14,'right');
  var nb=st.D.filter(function(d){return d.bad}).length;
  chips('srob',['Bad recordings '+nb+' of '+n,'Least-squares error '+ise(st.LS).toFixed(2),'Robust error '+ise(st.RB).toFixed(2),st.conv?'Robust fit settled in '+st.iters+' iterations':'Robust fit did not settle'])}
 function upd(){build();fit();draw()}
 on('robp','input',function(){st.p=this.value/100;document.getElementById('robpv').textContent=this.value;upd()});
 on('robnew','click',function(){gen();upd()});
 return {init:function(){gen();upd()},draw:draw}})();

/* ---------- 4. Network meta-analysis loop inconsistency ---------- */
var NM=(function(){
 var TR=['Cold water','Compression','Massage','Rest'],EFF=[-.5,-.3,-.4,0],SIG=.2,
  ED=[[0,3,6],[1,3,5],[2,3,4],[0,1,3],[1,2,3],[0,2,2]],LOOP={'0-1':1,'1-2':1,'0-2':1};
 var st={seed:8,d:0,t:.2};
 function gen(){var r=rng(st.seed++);st.raw=ED.map(function(e){var s=[];for(var i=0;i<e[2];i++)s.push({re:gauss(r),we:gauss(r)});return s})}
 function pooled(){return ED.map(function(e,k){var tr=EFF[e[0]]-EFF[e[1]]+(k===5?st.d:0),s=0;st.raw[k].forEach(function(q){s+=tr+st.t*q.re+SIG*q.we});return s/e[2]})}
 function vars(){var k=function(i){return ED[i][2]},fe=[3,4,5].map(function(i){return SIG*SIG/k(i)}),re=[3,4,5].map(function(i){return (SIG*SIG+st.t*st.t)/k(i)});return {fe:fe,re:re}}
 function rej(delta,vass,vtrue){var cr=1.96*Math.sqrt(vass),s=Math.sqrt(vtrue);return Phi((delta-cr)/s)+Phi((-delta-cr)/s)}
 function draw(){var cv=document.getElementById('cnma'),narrow=cv.clientWidth<520,g=setupH(cv,narrow?560:380),c=g.c,w=g.w,h=g.h;
  var P=pooled(),V=vars(),vfe=V.fe[0]+V.fe[1]+V.fe[2],vre=V.re[0]+V.re[1]+V.re[2],dir=P[5],ind=P[3]+P[4],D=dir-ind;
  var nw=narrow?w:w*.38,nh=narrow?200:h,cx=nw/2,cy=narrow?110:h/2,rr=Math.min(nw,nh)*.32,pos=[[cx-rr,cy-rr*.8],[cx+rr,cy-rr*.8],[cx+rr,cy+rr*.8],[cx-rr,cy+rr*.8]];
  txt(c,'EVIDENCE NETWORK',cx,16,'center','#C9D3E0');
  ED.forEach(function(e){var a=pos[e[0]],b=pos[e[1]],lp=LOOP[e[0]+'-'+e[1]];c.strokeStyle=lp?'#68ACE5':'#3A404A';c.lineWidth=1+e[2]*1.1;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();
   var mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(e[0]===0&&e[1]===2){mx-=rr*.35;my-=rr*.28}if(e[0]===1&&e[1]===3){mx+=14;my+=10}c.fillStyle='#0D0F13';c.fillRect(mx-10,my-8,20,15);txt(c,String(e[2]),mx,my+4,'center',lp?'#68ACE5':'#8B93A0')});
  pos.forEach(function(p,i){c.fillStyle='#1C2027';c.strokeStyle=i<3?'#68ACE5':'#6E7684';c.lineWidth=1.5;c.beginPath();c.arc(p[0],p[1],7,0,6.283);c.fill();c.stroke();txt(c,TR[i],p[0],p[1]+(i<2?-14:22),'center','#EEF1F5')});
  txt(c,'numbers = studies · blue = loop tested',cx,narrow?nh-4:h-8,'center');
  var L=narrow?96:nw+68,Wd=w-L-14,T1=narrow?nh+26:24,H1=narrow?110:h*.36;
  txt(c,'COLD WATER vs MASSAGE',narrow?4:L-60,T1-8,'left','#C9D3E0');var se=Math.sqrt(vfe),rows=[['Direct',dir,Math.sqrt(st.useRE?V.re[2]:V.fe[2])],['Indirect',ind,Math.sqrt((st.useRE?V.re[0]+V.re[1]:V.fe[0]+V.fe[1]))],['Difference',D,Math.sqrt(st.useRE?vre:vfe)]];
  var lo=-1.6,hi=1.6;function XF(v){return L+(Math.max(lo,Math.min(hi,v))-lo)/(hi-lo)*Wd}
  c.strokeStyle='#2A2F37';c.setLineDash([3,4]);c.beginPath();c.moveTo(XF(0),T1);c.lineTo(XF(0),T1+H1);c.stroke();c.setLineDash([]);
  rows.forEach(function(rw,i){var y=T1+14+i*(H1-20)/2,col=i===2?(Math.abs(rw[1])/rw[2]>1.96?'#F2B36B':'#68ACE5'):'#C9D3E0';txt(c,rw[0],L-8,y+4,'right');c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.moveTo(XF(rw[1]-1.96*rw[2]),y);c.lineTo(XF(rw[1]+1.96*rw[2]),y);c.stroke();c.fillStyle=col;c.fillRect(XF(rw[1])-4,y-4,8,8)});
  [-1,0,1].forEach(function(v){txt(c,(v>0?'+':'')+v,XF(v),T1+H1+12,'center')});
  var T2=T1+H1+40,H2=h-T2-26;txt(c,'HOW OFTEN THE TEST FLAGS DISAGREEMENT',narrow?4:L-60,T2-8,'left','#C9D3E0');box(c,L,T2,Wd,H2);
  function XP(d){return L+d*Wd}function YP(p){return T2+H2-p*H2}
  [0,.25,.5,.75,1].forEach(function(p){txt(c,pct(p),L-6,YP(p)+4,'right')});c.strokeStyle='#8B93A0';c.setLineDash([3,4]);c.beginPath();c.moveTo(L,YP(.05));c.lineTo(L+Wd,YP(.05));c.stroke();c.setLineDash([]);
  [[vre,'#68ACE5'],[vfe,'#F2B36B']].forEach(function(s){c.strokeStyle=s[1];c.lineWidth=2;c.beginPath();for(var d=0;d<=1.0001;d+=.02){var y=YP(rej(d,s[0],vre));d?c.lineTo(XP(d),y):c.moveTo(XP(d),y)}c.stroke()});
  c.strokeStyle='#EEF1F5';c.beginPath();c.moveTo(XP(st.d),T2);c.lineTo(XP(st.d),T2+H2);c.stroke();[0,.5,1].forEach(function(d){txt(c,d.toFixed(1),XP(d),h-8,'center')});txt(c,'true disagreement →',L+Wd,h-8,'right');
  wm(c,w-14,14,'right');
  var szFE=rej(0,vfe,vre),pwRE=rej(st.d,vre,vre),pwFE=rej(st.d,vfe,vre);
  chips('snma',['Observed difference '+(D>0?'+':'')+D.toFixed(2),'False-alarm rate if spread ignored '+pct(szFE),'Detection now: allows spread '+pct(pwRE)+' · ignores '+pct(pwFE)])}
 st.useRE=true;
 on('nmad','input',function(){st.d=+this.value;document.getElementById('nmadv').textContent=st.d.toFixed(2);draw()});
 on('nmat','input',function(){st.t=+this.value;document.getElementById('nmatv').textContent=st.t.toFixed(2);draw()});
 on('nmanew','click',function(){gen();draw()});
 return {init:function(){gen();draw()},draw:draw}})();

/* ---------- 5. Regularisation tuning ---------- */
var RG=(function(){
 var NAMES=['Sprint exposure','ACWR','Sleep','CMJ change','HRV change','sRPE','Age','Random noise'],BT=[1.1,-.6,.5,.4,0,0,0,0],COL=['#68ACE5','#F2B36B','#6FD3A2','#B9A4F5','#6E7684','#6E7684','#6E7684','#6E7684'],
  n=100,p=8,NL=30,LAM=[];for(var i=0;i<NL;i++)LAM.push(Math.exp(Math.log(.05)+i/(NL-1)*(Math.log(400)-Math.log(.05))));
 var st={seed:21,li:12};
 function sig(v){return 1/(1+Math.exp(-v))}
 function gen(){var r=rng(st.seed++);st.X=[];st.y=[];for(var i=0;i<n;i++){var f=gauss(r),x=[];for(var j=0;j<p;j++)x.push(j<6?.45*f+.89*gauss(r):gauss(r));st.X.push([1].concat(x));st.y.push(r()<sig(-.3+x.reduce(function(s,v,j){return s+v*BT[j]},0))?1:0)}}
 function fitR(Xs,ys,lam,b0){var q=p+1,b=b0?b0.slice():new Array(q).fill(0),A,H;
  for(var it=0;it<30;it++){H=[];var g=new Array(q).fill(0);for(var a=0;a<q;a++)H.push(new Array(q).fill(0));
   Xs.forEach(function(x,i){var mu=sig(x.reduce(function(s,v,k){return s+v*b[k]},0)),W=Math.max(mu*(1-mu),1e-6);for(var a=0;a<q;a++){g[a]+=x[a]*(ys[i]-mu);for(var c=0;c<q;c++)H[a][c]+=W*x[a]*x[c]}});
   A=H.map(function(r){return r.slice()});for(a=1;a<q;a++){A[a][a]+=lam;g[a]-=lam*b[a]}var s=solve(A,g),mx=0;b=b.map(function(v,k){mx=Math.max(mx,Math.abs(s[k]));return v+s[k]});if(mx<1e-7)break}
  return {b:b,H:H,A:A}}
 function dev(Xs,ys,b){var d=0;Xs.forEach(function(x,i){var mu=Math.min(1-1e-9,Math.max(1e-9,sig(x.reduce(function(s,v,k){return s+v*b[k]},0))));d-=2*(ys[i]?Math.log(mu):Math.log(1-mu))});return d}
 function run(){var path=[],bic=[],df=[],prev=null;
  for(var l=0;l<NL;l++){var f=fitR(st.X,st.y,LAM[l],prev);prev=f.b;path.push(f.b);var tr=0;for(var c=0;c<p+1;c++){var e=new Array(p+1).fill(0);e[c]=1;var col=solve(f.A,f.H.map(function(r){return r[c]}));tr+=col[c]}df.push(tr);bic.push(dev(st.X,st.y,f.b)+Math.log(n)*tr)}
  var folds=5,cvm=[],cvs=[];for(l=0;l<NL;l++){cvm.push(0);cvs.push(0)}var per=[];for(l=0;l<NL;l++)per.push([]);
  for(var k=0;k<folds;k++){var tr_X=[],tr_y=[],te_X=[],te_y=[];st.X.forEach(function(x,i){if(i%folds===k){te_X.push(x);te_y.push(st.y[i])}else{tr_X.push(x);tr_y.push(st.y[i])}});prev=null;
   for(l=0;l<NL;l++){var ff=fitR(tr_X,tr_y,LAM[l],prev);prev=ff.b;per[l].push(dev(te_X,te_y,ff.b)/te_X.length)}}
  per.forEach(function(a,l){var m=a.reduce(function(s,v){return s+v},0)/a.length;cvm[l]=m;cvs[l]=Math.sqrt(a.reduce(function(s,v){return s+(v-m)*(v-m)},0)/(a.length-1)/a.length)});
  var iCV=0,iB=0;for(l=1;l<NL;l++){if(cvm[l]<cvm[iCV])iCV=l;if(bic[l]<bic[iB])iB=l}
  st.path=path;st.bic=bic;st.df=df;st.cvm=cvm;st.cvs=cvs;st.iCV=iCV;st.iB=iB}
 function lf(v){return v<1?v.toFixed(2):v<10?v.toFixed(1):Math.round(v)}
 function draw(){var cv=document.getElementById('creg'),g=setupH(cv,380),c=g.c,w=g.w,h=g.h,L=44,W=w-L-14,T1=22,H1=(h-80)*.55,T2=T1+H1+34,H2=h-T2-26;
  function X_(l){return L+l/(NL-1)*W}
  var bm=0;st.path.forEach(function(b){b.slice(1).forEach(function(v){bm=Math.max(bm,Math.abs(v))})});bm*=1.1;function Y1(v){return T1+H1/2-v/bm*H1/2}
  box(c,L,T1,W,H1);txt(c,'COEFFICIENTS AS THE PENALTY GROWS →',L,T1-8,'left','#C9D3E0');c.strokeStyle='#2A2F37';c.beginPath();c.moveTo(L,Y1(0));c.lineTo(L+W,Y1(0));c.stroke();
  for(var j=p-1;j>=0;j--){c.strokeStyle=COL[j];c.lineWidth=j<4?2:1.2;c.beginPath();st.path.forEach(function(b,l){l?c.lineTo(X_(l),Y1(b[j+1])):c.moveTo(X_(l),Y1(b[j+1]))});c.stroke()}
  var cvlo=Math.min.apply(null,st.cvm.map(function(v,l){return v-st.cvs[l]})),cvhi=Math.max.apply(null,st.cvm.map(function(v,l){return v+st.cvs[l]})),blo=Math.min.apply(null,st.bic),bhi=Math.max.apply(null,st.bic);
  function Yc(v){return T2+H2-(v-cvlo)/(cvhi-cvlo)*H2}function Yb(v){return T2+H2-(v-blo)/(bhi-blo)*H2}
  box(c,L,T2,W,H2);txt(c,'CHOOSING λ (curves scaled to fit; lower is better)',L,T2-8,'left','#C9D3E0');
  c.fillStyle='rgba(104,172,229,.15)';c.beginPath();st.cvm.forEach(function(v,l){var y=Yc(v+st.cvs[l]);l?c.lineTo(X_(l),y):c.moveTo(X_(l),y)});for(var l=NL-1;l>=0;l--)c.lineTo(X_(l),Yc(st.cvm[l]-st.cvs[l]));c.closePath();c.fill();
  [[st.cvm,Yc,'#68ACE5'],[st.bic,Yb,'#B9A4F5']].forEach(function(s){c.strokeStyle=s[2];c.lineWidth=2;c.beginPath();s[0].forEach(function(v,l){l?c.lineTo(X_(l),s[1](v)):c.moveTo(X_(l),s[1](v))});c.stroke()});
  [[st.iCV,'#68ACE5'],[st.iB,'#B9A4F5']].forEach(function(s){c.strokeStyle=s[1];c.setLineDash([4,4]);c.beginPath();c.moveTo(X_(s[0]),T1);c.lineTo(X_(s[0]),T2+H2);c.stroke();c.setLineDash([])});
  c.strokeStyle='#EEF1F5';c.lineWidth=1;c.beginPath();c.moveTo(X_(st.li),T1);c.lineTo(X_(st.li),T2+H2);c.stroke();
  [0,10,20,29].forEach(function(l){txt(c,'λ='+lf(LAM[l]),X_(l),h-8,l===0?'left':l===29?'right':'center')});wm(c,w-14,14,'right');
  document.getElementById('reglv').textContent=lf(LAM[st.li]);
  document.getElementById('lreg').innerHTML=NAMES.map(function(nm,j){return '<span><i style="background:'+COL[j]+'"></i>'+nm+(j>=4?' (no real effect)':'')+'</span>'}).join('')+'<span><i style="background:#68ACE5"></i>5-fold CV</span><span><i style="background:#B9A4F5"></i>Single-fit criterion (stand-in)</span>';
  var inter=st.iCV>0&&st.iCV<NL-1&&st.iB>0&&st.iB<NL-1;
  chips('sreg',['CV: '+(5*NL)+' fits → λ = '+lf(LAM[st.iCV]),'Single-fit: '+NL+' fits → λ = '+lf(LAM[st.iB]),inter?'Both picks sit inside the range':'A pick hit the edge of the range','At cursor: effective df '+st.df[st.li].toFixed(1)])}
 on('regl','input',function(){st.li=+this.value;draw()});
 on('regnew','click',function(){gen();run();draw()});
 return {init:function(){gen();run();draw()},draw:draw}})();

[LP,RP,RB,NM,RG].forEach(function(m){try{m.init()}catch(e){console.error(e)}});
var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){[LP,RP,RB,NM,RG].forEach(function(m){m.draw()})},140)});
})();
