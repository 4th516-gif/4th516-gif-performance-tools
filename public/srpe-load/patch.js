/* sRPE Load Builder, Dec 2026: demo plan generator, live plan/model chart, plan-day colors.
   Loads the original page (app.html, unchanged), applies edits.txt, then draws it. */
(function(){
function parse(t){var out=[],re=/@@ANCHOR\n([\s\S]*?)\n@@OLD\n([\s\S]*?)\n@@NEW\n([\s\S]*?)\n@@END\n/g,m;while((m=re.exec(t)))out.push([m[1],m[2],m[3]]);return out}
function get(u){return fetch(u,{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.text()})}
Promise.all([get('/srpe-load/app.html'),get('/srpe-load/edits.txt').catch(function(){return ''})]).then(function(x){
var h=x[0],E=parse(x[1]),out=h,ok=E.length>0;
E.forEach(function(e){if(!ok)return;var k=e[0]+e[1],i=out.indexOf(k);if(i<0||out.indexOf(k,i+1)>=0){ok=false;return}out=out.slice(0,i)+e[0]+e[2]+out.slice(i+k.length)});
if(!ok){console.warn('sRPE edits did not apply; showing the original page.');out=h}
document.open();document.write(out);document.close()}).catch(function(e){document.body.textContent='Could not load the sRPE Load Builder ('+e.message+'). Refresh to try again.'})})();
