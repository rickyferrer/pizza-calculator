const $=id=>document.getElementById(id),esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SRC={shop:'Shop menu',third:'Third party',estimate:'Estimate'},HOME=[40.6965,-73.9935],phone=matchMedia('(max-width:760px)');
const usd=n=>'$'+(Number.isInteger(n)?n:n.toFixed(2)),ct=n=>n.toFixed(1)+'¢';
let mode='pie',active=null,me=null,rows=[],shown=null;
for(const s of SHOPS)s.id=slug(s.name);
for(const [id,all,vals] of [['style','All styles',SHOPS.flatMap(s=>s.styles)],['hood','All of Brooklyn',SHOPS.map(s=>s.hood)]])
 $(id).innerHTML=`<option value="">${all}</option>`+[...new Set(vals)].sort().map(v=>`<option>${esc(v)}</option>`).join('');
if(SHOPS.some(s=>s.pick))$('pickwrap').hidden=false;
const party=()=>mode==='pie'?+$('people').value:0,NEED=110;
const badge=s=>s.pick?' <span class="pick">Worth it</span>':'';
const ok=src=>!$('shoponly').checked||src==='shop';
const miles=s=>{if(!me)return null;const r=Math.PI/180,x=(s.lng-me[1])*r*Math.cos((s.lat+me[0])*r/2),y=(s.lat-me[0])*r;return 3959*Math.hypot(x,y)};
const feeds=sq=>Math.max(1,Math.round(sq/110));
function row(s){
 const mi=miles(s);
 if(mode==='pie'){
  const p=s.pies.filter(p=>ok(p.src)&&(!$('style').value||p.style===$('style').value)).map(p=>{const sq=area(p.size),q=party()?Math.ceil(party()*NEED/sq):1;return{...p,sq,q,total:q*p.price}}).sort((a,b)=>$('sort').value==='price'||party()?a.total-b.total||b.sq*b.q-a.sq*a.q:a.price/a.sq-b.price/b.sq)[0];
  return p?{s,mi,price:p.total,q:p.q,c:cents(p.price,p.sq),size:p.size,src:p.src,line:`${p.q>1?p.q+' × ':''}${p.label}, ${sizeText(p.size)}${p.q>1?', '+usd(p.price)+' each':''}`}:{s,mi,price:null}}
 const sl=s.slice;if(!sl||!ok(sl.src))return{s,mi,price:null};
 const r=s.pies.find(p=>!Array.isArray(p.size));
 return{s,mi,price:sl.price,c:r?cents(sl.price,area(r.size)/8):null,size:null,src:sl.src,line:r?`Plain slice, if 1/8 of the ${r.size}-inch pie`:'Plain slice, size unknown'}}
const tier=r=>mode==='pie'?(r.c<10?0:r.c<14?1:2):(r.price<3.5?0:r.price<4?1:2);
// Flat drawing of the pie, to scale. Cut lines take the tile color behind it.
const pic=(size,k)=>{
 if(!size)return'<svg width="62" height="66" viewBox="0 0 62 66"><path stroke="none" d="M31 66 0 13Q31-9 62 13Z"/></svg>';
 const q=Array.isArray(size),w=(q?size[1]:size)*k,h=(q?size[0]:size)*k,d=w/2;let cuts='';
 if(q)cuts=[1,2,3].map(n=>`M${w*n/4} 0V${h}`).join('')+`M0 ${h/2}H${w}`;
 else for(let a=0;a<4;a++){const x=Math.cos(a*Math.PI/4)*d,y=Math.sin(a*Math.PI/4)*d;cuts+=`M${(d-x).toFixed(1)} ${(d-y).toFixed(1)}L${(d+x).toFixed(1)} ${(d+y).toFixed(1)}`}
 return`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${q?`<rect stroke="none" width="${w}" height="${h}"/>`:`<circle stroke="none" cx="${d}" cy="${d}" r="${d}"/>`}<path fill="none" d="${cuts}"/></svg>`};
const unit=r=>r.c==null?'':`<span class="unit">${ct(r.c)} per sq in</span>`;
const body=(r,i)=>`<span class="pic t${tier(r)}" aria-hidden="true">${pic(r.size,3.9)}</span><span class="txt"><b>${i+1}. ${esc(r.s.name)}${badge(r.s)}</b><span class="muted">${esc(r.s.hood)}${r.mi!=null?` · ${r.mi.toFixed(1)} mi`:''}</span><span>${esc(r.line)}</span></span><span class="cost"><strong>${usd(r.price)}</strong>${unit(r)}${r.src!=='shop'?`<span class="muted tiny">${SRC[r.src]}</span>`:''}</span>`;
function compute(){
 const by={value:(a,b)=>mode==='pie'?a.c-b.c:a.price-b.price,price:(a,b)=>a.price-b.price,near:(a,b)=>(a.mi??0)-(b.mi??0)}[$('sort').value];
 const all=SHOPS.filter(s=>(!$('style').value||s.styles.includes($('style').value))&&(!$('hood').value||s.hood===$('hood').value)&&(!$('picks').checked||s.pick)).map(row);
 rows=all.filter(r=>r.price!=null).sort((a,b)=>by(a,b)||a.s.name.localeCompare(b.s.name));
 return all.filter(r=>r.price==null).sort((a,b)=>a.s.name.localeCompare(b.s.name))}
let rest=[];
function render(fit){
 rest=compute();
 $('people').disabled=mode!=='pie';
 if(shown&&$('deal'))$('deal').innerHTML=deal(SHOPS.find(s=>s.id===shown));
 $('count').textContent=party()?`Cheapest order for ${party()}`:`${rows.length} of ${rows.length+rest.length} shops priced`;
 $('list').innerHTML=rows.map((r,i)=>`<li><button class="row" data-id="${r.s.id}">${body(r,i)}</button></li>`).join('')+
  (rest.length?`<li><details${rows.length?'':' open'}><summary>${rest.length} more ${rest.length===1?'shop':'shops'} we can't compare yet</summary>${rest.map(r=>`<button class="row plain" data-id="${r.s.id}"><span class="txt"><b>${esc(r.s.name)}${badge(r.s)}</b><span class="muted">${esc(r.s.hood)}</span>${mode==='pie'&&r.s.priceText?`<span>${esc(r.s.priceText)}</span>`:''}</span></button>`).join('')}</details></li>`:'')||'<li class="empty">Nothing matches. Loosen a filter.</li>';
 $('cards').innerHTML=rows.map((r,i)=>`<button class="row card2" data-id="${r.s.id}">${body(r,i)}</button>`).join('');
 const L3=mode==='pie'?['Under 10¢','10 to 14¢','Over 14¢']:['Under $3.50','$3.50 to $4','$4 and up'];
 $('legend').innerHTML=`<b>${mode==='pie'?(party()?`Pin: cost to feed ${party()}. `:'Pin: pie price. ')+'Color: cost per sq in':'Pin and color: slice price'}</b>${L3.map((t,i)=>`<span><i class="t${i}"></i>${t}</span>`).join('')}<span><i class="dash"></i>Not from shop menu</span>`;
 if(!rows.some(r=>r.s.id===active))active=rows[0]?.s.id||null;
 if(map&&fit&&rows.length){const b=L.latLngBounds(rows.map(r=>[r.s.lat,r.s.lng]));map.fitBounds(b.pad(.12),{maxZoom:15,animate:false})}
 pins();mark();scrollCard()}
/* map */
const map=window.L&&L.map('map',{zoomControl:false}).setView(HOME,15);let layer;
if(map){L.control.zoom({position:'topright'}).addTo(map);
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'}).addTo(map);
 layer=L.layerGroup().addTo(map);map.on('zoomend moveend',pins)}
function pins(){
 if(!map)return;layer.clearLayers();const used=[];
 const view=map.getBounds().pad(.2),add=(s,html,cls,size,z,label)=>{const m=L.marker([s.lat,s.lng],{icon:L.divIcon({className:'pin '+cls,html,iconSize:size}),zIndexOffset:z,title:label,alt:label}).addTo(layer);m.on('click',()=>pick(s.id,true))};
 rest.forEach(r=>view.contains([r.s.lat,r.s.lng])&&add(r.s,'','none',[12,12],-900,r.s.name+', no price to compare yet'));
 [...rows].sort((a,b)=>(b.s.id===active)-(a.s.id===active)).forEach((r,i)=>{
  if(!view.contains([r.s.lat,r.s.lng]))return;
  const p=map.latLngToContainerPoint([r.s.lat,r.s.lng]),w=usd(r.price).length*9+20,on=r.s.id===active;
  const free=on||!used.some(q=>Math.abs(q.x-p.x)<(q.w+w)/2+2&&Math.abs(q.y-p.y)<30);if(free)used.push({x:p.x,y:p.y,w});
  add(r.s,free?usd(r.price):'',`t${tier(r)}${r.src!=='shop'?' dash':''}${Array.isArray(r.size)?' square':''}${on?' on':''}${free?'':' dot'}`,free?[w,28]:[18,18],on?2000:free?1000-i:-i,`${r.s.name}, ${usd(r.price)}${r.c!=null?', '+ct(r.c)+' per square inch':''}`)})}
function mark(){document.querySelectorAll('.row[data-id]').forEach(b=>b.classList.toggle('on',b.dataset.id===active))}
function show(s){if(map&&!map.getBounds().pad(-.15).contains([s.lat,s.lng]))map.setView([s.lat,s.lng],Math.max(map.getZoom(),14),{animate:false})}
let quiet=0;
function scrollCard(){const i=rows.findIndex(r=>r.s.id===active),c=$('cards').children[i];if(c){quiet=Date.now()+300;$('cards').scrollLeft=c.offsetLeft-($('cards').clientWidth-c.offsetWidth)/2}}
function pick(id,fromMap){const ranked=rows.some(r=>r.s.id===id);if(ranked)active=id;pins();mark();
 if(fromMap&&phone.matches&&ranked)return scrollCard();location.hash=id}
/* shop details */
const tel=p=>p.replace(/\D/g,'');
function details(){
 const s=SHOPS.find(x=>'#'+x.id===location.hash),d=$('detail');
 if(!s){const was=shown;shown=null;d.hidden=true;document.body.classList.remove('open');if(was){if(map)setTimeout(()=>map.invalidateSize());document.querySelector(`#list .row[data-id="${was}"]`)?.focus({preventScroll:true})}return}
 shown=s.id;if(rows.some(r=>r.s.id===s.id)){active=s.id;mark()}show(s);pins();
 const q=encodeURIComponent(`${s.name} ${s.address} Brooklyn NY`),pies=s.pies.map(p=>({...p,sq:area(p.size)})).sort((a,b)=>a.price/a.sq-b.price/b.sq),b=pies[0];
 d.innerHTML=`<button id="close">← All shops</button><h2 tabindex="-1">${esc(s.name)}</h2><p class="muted">${esc(s.hood)} · ${s.styles.map(esc).join(', ')}</p>${s.pick?`<p class="note"><span class="pick">Worth it</span> ${esc(s.pick)}</p>`:''}<div id="deal">${deal(s)}</div>
 ${b?`<div class="hero t${((c)=>c<10?0:c<14?1:2)(cents(b.price,b.sq))}">${pic(b.size,7.4)}<div><strong>${usd(b.price)}</strong><b>${ct(cents(b.price,b.sq))} per sq in</b><span>${esc(b.label)}, ${sizeText(b.size)}</span><span>Feeds about ${feeds(b.sq)}</span></div></div>`:`<div class="in" style="padding-bottom:0"><p class="note">${s.priceText?esc(s.priceText)+'. ':''}We can't compare its pies yet: ${s.priceText?'no confirmed size':'no price and size'}.</p></div>`}
 <div class="in">${pies.length>1?`<ul class="sizes">${pies.slice(1).map(p=>`<li><span>${esc(p.label)}, ${sizeText(p.size)}</span><span><b>${usd(p.price)}</b> · ${ct(cents(p.price,p.sq))}</span></li>`).join('')}</ul>`:''}
 ${s.slice?`<p>Plain slice: <b>${usd(s.slice.price)}</b>${s.slice.src!=='shop'?' (third party)':''}</p>`:''}
 <div id="google" aria-live="polite"></div>
 <div class="acts">${(s.order||[]).map(([n,u],i)=>`<a class="btn${i?' alt':''}" target="_blank" rel="noopener" href="${esc(u)}">${n.startsWith('Shop')?'Order from the shop':'Order on '+esc(n)}</a>`).join('')}<span id="call">${s.phone?`<a class="btn alt" href="tel:+1${tel(s.phone)}">Call ${esc(s.phone)}</a>`:''}</span></div>
 ${s.order?'':'<p class="muted">No online ordering link on file.</p>'}
 <h3>Where</h3><p>${esc(s.address)}, Brooklyn<br><a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${q}">Directions</a> · <a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${q}">Google reviews</a></p>
 <p class="muted">${b&&b.src!=='shop'?`Price source: ${SRC[b.src].toLowerCase()}. Check before you go. `:''}${s.note?esc(s.note)+' ':''}${s.url?`<a target="_blank" rel="noopener" href="${esc(s.url)}">Price source</a>`:''}</p>${form(s)}</div>`;wire(s);
 d.hidden=false;d.scrollTop=0;document.body.classList.add('open');$('close').onclick=()=>{history.replaceState(null,'',location.pathname);details()};d.querySelector('h2').focus({preventScroll:true});live(s)}
function deal(s){const r=party()?row(s):null;return r&&r.price!=null?`<p class="note">To feed ${party()}: <b>${r.q} × ${esc(r.line.replace(/^\d+ × /,'').split(',')[0])}</b>, <b>${usd(r.price)}</b> <span class="muted tiny">at 110 sq in a person</span></p>`:''}
function form(s){const opts=[...s.pies.map(p=>`${p.label}, ${sizeText(p.size)}`),...(s.pies.length?[]:['Large plain pie']),'Plain slice','Something else'];
 return `<details class="fix"><summary>Wrong price?</summary><form id="report"><p>Just saw the menu? Tell us what it says. We check reports before changing anything.</p>
 <label>What<select name="item">${opts.map(o=>`<option>${esc(o)}</option>`).join('')}</select></label>
 <label>Price now ($)<input name="price" type="number" inputmode="decimal" min="0.5" max="200" step="0.01"></label>
 <label>Size, if you know it<input name="size" maxlength="30" placeholder="18 in"></label>
 <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
 <button class="btn alt">Send</button><p id="sent" role="status"></p></form></details>`}
function wire(s){const f=$('report');f.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f)),say=t=>$('sent').textContent=t,b=f.querySelector('button');
 if(!d.price&&!d.size.trim())return say('Add a price or a size.');b.disabled=true;say('Sending…');
 try{const r=await fetch('/api/report',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...d,shop:s.id})});if(!r.ok)throw 0;f.innerHTML='<p role="status"><b>Thanks.</b> We\'ll check it.</p>'}catch(x){b.disabled=false;say("That didn't send. Please try again.")}}}
// Google facts are fetched on open and never saved, which is what Google's terms require.
async function live(s){
 try{const r=await fetch('/api/place?shop='+s.id);if(!r.ok||shown!==s.id)return;const g=await r.json();if(shown!==s.id)return;
  const today=g.hours?.[(new Date().getDay()+6)%7];
  $('google').innerHTML=`<div class="gbox">${g.status&&g.status!=='OPERATIONAL'?`<b>${g.status==='CLOSED_PERMANENTLY'?'Permanently closed':'Temporarily closed'}</b>`:''}${g.rating?`<span><b class="stars">${g.rating.toFixed(1)}</b> out of 5 · ${Number(g.count||0).toLocaleString()} ratings</span>`:''}${g.open!=null?`<span><b>${g.open?'Open now':'Closed now'}</b>${today?' · '+esc(today):''}</span>`:''}<a target="_blank" rel="noopener" href="${esc(g.url||'#')}">Google Maps</a></div>`;
  if(!s.phone&&g.phone)$('call').innerHTML=`<a class="btn alt" href="tel:+1${tel(g.phone)}">Call ${esc(g.phone)}</a>`}catch(e){}}
/* controls */
document.addEventListener('click',e=>{const b=e.target.closest('.row[data-id]');if(b)pick(b.dataset.id)});
$('list').addEventListener('mouseover',e=>{if(phone.matches)return;const b=e.target.closest('.row[data-id]');if(b&&b.dataset.id!==active&&rows.some(r=>r.s.id===b.dataset.id)){active=b.dataset.id;pins();mark()}});
$('cards').addEventListener('scroll',()=>{if(Date.now()<quiet||!$('cards').clientWidth)return;clearTimeout(scrollCard.t);scrollCard.t=setTimeout(()=>{const c=$('cards');if(!c.clientWidth)return;const mid=c.scrollLeft+c.clientWidth/2,i=[...c.children].findIndex(x=>x.offsetLeft+x.offsetWidth+6>mid),r=rows[i];if(r&&r.s.id!==active){active=r.s.id;show(r.s);pins();mark()}},90)});
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',x===b));render(true)});
$('style').onchange=$('hood').onchange=$('shoponly').onchange=$('picks').onchange=()=>render(true);
$('people').onchange=()=>{if($('sort').value!=='near')$('sort').value=party()?'price':'value';render()};
$('sort').onchange=()=>{if($('sort').value!=='near'||me)return render();
 const no=()=>{$('sort').value='value';render();$('count').textContent='Location is off, so showing best value'};
 if(!navigator.geolocation)return no();$('count').textContent='Finding you…';
 navigator.geolocation.getCurrentPosition(p=>{me=[p.coords.latitude,p.coords.longitude];active=null;render();if(rows[0])show(rows[0].s)},no,{timeout:10000})};
$('switch').onclick=()=>{const v=document.body.dataset.view==='map'?'list':'map';document.body.dataset.view=v;$('switch').textContent=v==='map'?'Show list':'Show map';if(v==='map'&&map){map.invalidateSize();pins();scrollCard()}};
addEventListener('hashchange',details);
render();active=rows.find(r=>map&&map.getBounds().contains([r.s.lat,r.s.lng]))?.s.id||active;pins();mark();scrollCard();details();
