const $=id=>document.getElementById(id),esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SRC={shop:'Shop menu',third:'Third party',estimate:'Estimate'},HOME=[40.6965,-73.9935],phone=matchMedia('(max-width:760px)');
const usd=n=>'$'+(Number.isInteger(n)?n:n.toFixed(2)),ct=n=>n.toFixed(1)+'¢';
let mode='pie',active=null,me=null,rows=[],shown=null;
for(const s of SHOPS)s.id=slug(s.name);
for(const [id,all,vals] of [['style','All styles',SHOPS.flatMap(s=>s.styles)],['hood','All of Brooklyn',SHOPS.map(s=>s.hood)]])
 $(id).innerHTML=`<option value="">${all}</option>`+[...new Set(vals)].sort().map(v=>`<option>${esc(v)}</option>`).join('');
const ok=src=>!$('shoponly').checked||src==='shop';
const miles=s=>{if(!me)return null;const r=Math.PI/180,x=(s.lng-me[1])*r*Math.cos((s.lat+me[0])*r/2),y=(s.lat-me[0])*r;return 3959*Math.hypot(x,y)};
const feeds=sq=>Math.max(1,Math.round(sq/110));
function row(s){
 const mi=miles(s);
 if(mode==='pie'){
  const p=s.pies.filter(p=>ok(p.src)&&(!$('style').value||p.style===$('style').value)).map(p=>({...p,sq:area(p.size)})).sort((a,b)=>$('sort').value==='price'?a.price-b.price:a.price/a.sq-b.price/b.sq)[0];
  return p?{s,mi,price:p.price,c:cents(p.price,p.sq),size:p.size,src:p.src,line:`${p.label}, ${sizeText(p.size)}`}:{s,mi,price:null}}
 const sl=s.slice;if(!sl||!ok(sl.src))return{s,mi,price:null};
 const r=s.pies.find(p=>!Array.isArray(p.size));
 return{s,mi,price:sl.price,c:r?cents(sl.price,area(r.size)/8):null,size:null,src:sl.src,line:r?`Plain slice, if 1/8 of the ${r.size}-inch pie`:'Plain slice, size unknown'}}
const tier=r=>mode==='pie'?(r.c<10?0:r.c<14?1:2):(r.price<3.5?0:r.price<4?1:2);
const pic=(size,k)=>{const q=Array.isArray(size),w=size?(q?size[1]:size)*k:0,h=size?(q?size[0]:size)*k:0;return size?`<span class="pie${q?' sq':''}" style="width:${w}px;height:${h}px"></span>`:'<span class="wedge"></span>'};
const unit=r=>r.c==null?'':`<span class="unit t${mode==='pie'?tier(r):3}">${ct(r.c)} per sq in</span>`;
const body=(r,i)=>`<span class="pic" aria-hidden="true">${pic(r.size,2.5)}</span><span class="txt"><b>${i+1}. ${esc(r.s.name)}</b><span class="muted">${esc(r.s.hood)}${r.mi!=null?` · ${r.mi.toFixed(1)} mi`:''}</span><span>${esc(r.line)}</span></span><span class="cost"><strong>${usd(r.price)}</strong>${unit(r)}${r.src!=='shop'?`<span class="muted tiny">${SRC[r.src]}</span>`:''}</span>`;
function compute(){
 const by={value:(a,b)=>mode==='pie'?a.c-b.c:a.price-b.price,price:(a,b)=>a.price-b.price,near:(a,b)=>(a.mi??0)-(b.mi??0)}[$('sort').value];
 const all=SHOPS.filter(s=>(!$('style').value||s.styles.includes($('style').value))&&(!$('hood').value||s.hood===$('hood').value)).map(row);
 rows=all.filter(r=>r.price!=null).sort((a,b)=>by(a,b)||a.s.name.localeCompare(b.s.name));
 return all.filter(r=>r.price==null).sort((a,b)=>a.s.name.localeCompare(b.s.name))}
let rest=[];
function render(fit){
 rest=compute();
 $('count').textContent=`${rows.length} of ${rows.length+rest.length} shops priced`;
 $('list').innerHTML=rows.map((r,i)=>`<li><button class="row" data-id="${r.s.id}">${body(r,i)}</button></li>`).join('')+
  (rest.length?`<li><details${rows.length?'':' open'}><summary>${rest.length} more ${rest.length===1?'shop':'shops'} we can't compare yet</summary>${rest.map(r=>`<button class="row plain" data-id="${r.s.id}"><span class="txt"><b>${esc(r.s.name)}</b><span class="muted">${esc(r.s.hood)}</span>${mode==='pie'&&r.s.priceText?`<span>${esc(r.s.priceText)}</span>`:''}</span></button>`).join('')}</details></li>`:'')||'<li class="empty">Nothing matches. Loosen a filter.</li>';
 $('cards').innerHTML=rows.map((r,i)=>`<button class="row card2" data-id="${r.s.id}">${body(r,i)}</button>`).join('');
 const L3=mode==='pie'?['Under 10¢','10 to 14¢','Over 14¢']:['Under $3.50','$3.50 to $4','$4 and up'];
 $('legend').innerHTML=`<b>${mode==='pie'?'Pin: pie price. Color: cost per sq in':'Pin and color: slice price'}</b>${L3.map((t,i)=>`<span><i class="t${i}"></i>${t}</span>`).join('')}<span><i class="dash"></i>Not from shop menu</span>`;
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
  const p=map.latLngToContainerPoint([r.s.lat,r.s.lng]),w=usd(r.price).length*8+20,on=r.s.id===active;
  const free=on||!used.some(q=>Math.abs(q.x-p.x)<(q.w+w)/2+2&&Math.abs(q.y-p.y)<30);if(free)used.push({x:p.x,y:p.y,w});
  add(r.s,free?usd(r.price):'',`t${tier(r)}${r.src!=='shop'?' dash':''}${on?' on':''}${free?'':' dot'}`,free?[w,28]:[18,18],on?2000:free?1000-i:-i,`${r.s.name}, ${usd(r.price)}${r.c!=null?', '+ct(r.c)+' per square inch':''}`)})}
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
 d.innerHTML=`<button id="close">← All shops</button><h2 tabindex="-1">${esc(s.name)}</h2><p class="muted">${esc(s.hood)} · ${s.styles.map(esc).join(', ')}</p>
 ${b?`<div class="hero">${pic(b.size,4.4)}<div><strong>${usd(b.price)}</strong><b>${ct(cents(b.price,b.sq))} per sq in</b><span>${esc(b.label)}, ${sizeText(b.size)}</span><span>Feeds about ${feeds(b.sq)}</span></div></div>`:`<p class="note">${s.priceText?esc(s.priceText)+'. ':''}We can't compare its pies yet: ${s.priceText?'no confirmed size':'no price and size'}.</p>`}
 ${pies.length>1?`<ul class="sizes">${pies.slice(1).map(p=>`<li><span>${esc(p.label)}, ${sizeText(p.size)}</span><span><b>${usd(p.price)}</b> · ${ct(cents(p.price,p.sq))}</span></li>`).join('')}</ul>`:''}
 ${s.slice?`<p>Plain slice: <b>${usd(s.slice.price)}</b>${s.slice.src!=='shop'?' (third party)':''}</p>`:''}
 <div id="google" aria-live="polite"></div>
 <div class="acts">${(s.order||[]).map(([n,u],i)=>`<a class="btn${i?' alt':''}" target="_blank" rel="noopener" href="${esc(u)}">${n.startsWith('Shop')?'Order from the shop':'Order on '+esc(n)}</a>`).join('')}<span id="call">${s.phone?`<a class="btn alt" href="tel:+1${tel(s.phone)}">Call ${esc(s.phone)}</a>`:''}</span></div>
 ${s.order?'':'<p class="muted">No online ordering link on file.</p>'}
 <h3>Where</h3><p>${esc(s.address)}, Brooklyn<br><a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${q}">Directions</a> · <a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${q}">Google reviews</a></p>
 <p class="muted">${b&&b.src!=='shop'?`Price source: ${SRC[b.src].toLowerCase()}. Check before you go. `:''}${s.note?esc(s.note)+' ':''}${s.url?`<a target="_blank" rel="noopener" href="${esc(s.url)}">Price source</a>`:''}</p>`;
 d.hidden=false;d.scrollTop=0;document.body.classList.add('open');$('close').onclick=()=>{history.replaceState(null,'',location.pathname);details()};d.querySelector('h2').focus({preventScroll:true});live(s)}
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
$('style').onchange=$('hood').onchange=$('shoponly').onchange=()=>render(true);
$('sort').onchange=()=>{if($('sort').value!=='near'||me)return render();
 const no=()=>{$('sort').value='value';render();$('count').textContent='Location is off, so showing best value'};
 if(!navigator.geolocation)return no();$('count').textContent='Finding you…';
 navigator.geolocation.getCurrentPosition(p=>{me=[p.coords.latitude,p.coords.longitude];active=null;render();if(rows[0])show(rows[0].s)},no,{timeout:10000})};
$('switch').onclick=()=>{const v=document.body.dataset.view==='map'?'list':'map';document.body.dataset.view=v;$('switch').textContent=v==='map'?'Show list':'Show map';if(v==='map'&&map){map.invalidateSize();pins();scrollCard()}};
addEventListener('hashchange',details);
render();active=rows.find(r=>map&&map.getBounds().contains([r.s.lat,r.s.lng]))?.s.id||active;pins();mark();scrollCard();details();
