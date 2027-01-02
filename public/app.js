const $=id=>document.getElementById(id);
const SRC={shop:'Shop menu',third:'Third party',estimate:'Estimate'},HOME=[40.6965,-73.9935],phone=matchMedia('(max-width:760px)');
$('legend').open=!phone.matches;
let mode='pie',active=null,me=null,rows=[],shown=null;
// Explicit, stable location URL IDs are supplied by data.js.
for(const [id,all,vals] of [['style','All styles',SHOPS.flatMap(s=>s.styles)],['hood','All of Brooklyn',SHOPS.map(s=>s.hood)]])
 $(id).innerHTML=`<option value="">${all}</option>`+[...new Set(vals)].sort().map(v=>`<option>${esc(v)}</option>`).join('');
if(SHOPS.some(s=>s.pick))$('pickwrap').hidden=false;
const badge=s=>s.pick?' <span class="pick">Worth it</span>':'';
const miles=s=>{if(!me)return null;const r=Math.PI/180,x=(s.lng-me[1])*r*Math.cos((s.lat+me[0])*r/2),y=(s.lat-me[0])*r;return 3959*Math.hypot(x,y)};
const feeds=sq=>Math.max(1,Math.round(sq/110));
function row(s){
 const mi=miles(s);
 if(mode==='pie'){
  const p=s.pies.filter(p=>!$('style').value||p.style===$('style').value).map(p=>({...p,sq:area(p.size)})).sort((a,b)=>$('sort').value==='price'?a.price-b.price||b.sq-a.sq:a.price/a.sq-b.price/b.sq)[0];
  return p?{s,mi,price:p.price,c:cents(p.price,p.sq),size:p.size,src:p.src,line:`${p.label.replace(/^\d+-inch\s+/i,'')}, ${sizeText(p.size)}`}:{s,mi,price:null}}
 const sl=s.slice;if(!sl)return{s,mi,price:null};
 const r=s.pies.find(p=>!Array.isArray(p.size));
 return{s,mi,price:sl.price,c:r?cents(sl.price,area(r.size)/8):null,size:null,src:sl.src,line:r?`If 1/8 of ${[11,18].includes(r.size)?'an':'a'} ${r.size}-inch pie`:'Size unknown'}}
const tier=r=>mode==='pie'?(r.c<10?0:r.c<14?1:2):(r.price<3.5?0:r.price<4?1:2);
const unit=r=>r.c==null?'':`<span class="unit">${ct(r.c)} per sq in</span>`;
const sourceLabel=r=>r.src==='shop'?'Shop menu':r.src==='estimate'?'Estimated size':'Outside listing';
const body=(r,i)=>`<span class="strip t${tier(r)}" aria-hidden="true"></span><span class="txt"><b>${i+1}. ${esc(r.s.name)}${badge(r.s)}</b><span class="muted">${esc(r.s.hood)}${r.mi!=null?` · ${r.mi.toFixed(1)} mi`:''}</span><span>${esc(r.line)}</span><span class="price-origin ${esc(r.src)}">${sourceLabel(r)}</span></span><span class="cost"><strong>${usd(r.price)}</strong>${unit(r)}</span>`;
function compute(){
 const by={value:(a,b)=>mode==='pie'?a.c-b.c:a.price-b.price,price:(a,b)=>a.price-b.price,near:(a,b)=>(a.mi??0)-(b.mi??0)}[$('sort').value];
 const all=SHOPS.filter(s=>(!$('style').value||s.styles.includes($('style').value))&&(!$('hood').value||s.hood===$('hood').value)&&(!$('picks').checked||s.pick)).map(row);
 rows=all.filter(r=>r.price!=null).sort((a,b)=>by(a,b)||a.s.name.localeCompare(b.s.name));
 return all.filter(r=>r.price==null).sort((a,b)=>a.s.name.localeCompare(b.s.name))}
let rest=[];
function render(fit){
 rest=compute();
 $('count').textContent=`${rows.length} of ${rows.length+rest.length} shops priced`;updateFilterUI();
 $('list').innerHTML=rows.map((r,i)=>`<li class="shop" data-shop="${r.s.id}"><a class="row" href="/shops/${r.s.id}" data-id="${r.s.id}">${body(r,i)}</a><div class="gr"></div></li>`).join('')+
  (rest.length?`<li><details${rows.length?'':' open'}><summary>${rest.length} more ${rest.length===1?'shop':'shops'} we can't compare yet</summary>${rest.map(r=>`<div class="shop" data-shop="${r.s.id}"><a class="row plain" href="/shops/${r.s.id}" data-id="${r.s.id}"><span class="txt"><b>${esc(r.s.name)}${badge(r.s)}</b><span class="muted">${esc(r.s.hood)}</span>${mode==='pie'&&r.s.priceText?`<span>${esc(r.s.priceText)}</span>`:''}</span></a><div class="gr"></div></div>`).join('')}</details></li>`:'')||'<li class="empty">Nothing matches. Loosen a filter.</li>';
 $('cards').innerHTML=rows.map((r,i)=>`<div class="shop card2" data-shop="${r.s.id}"><button class="row" data-id="${r.s.id}">${body(r,i)}</button></div>`).join('');
 const L3=mode==='pie'?['Under 10¢','10 to 14¢','Over 14¢']:['Under $3.50','$3.50 to $4','$4 and up'];
 $('keys').innerHTML=`<b>${mode==='pie'?'Pin: pie price. Color: cost per sq in':'Pin and color: slice price'}</b>${L3.map((t,i)=>`<span><i class="t${i}"></i>${t}</span>`).join('')}<span><i class="dash"></i>Not from shop menu</span>`;
 if(!rows.some(r=>r.s.id===active))active=rows[0]?.s.id||null;
 if(fit)fitAll();
 pins();mark();scrollCard();watch()}
/* map: Google base map, our own pins. This key runs in the browser, so it is public by design:
   it must stay locked to our web addresses, and to Maps JavaScript API and Places UI Kit, in Google Cloud. */
const MAPS_KEY='AIzaSyCPzy_haEKixv7Jf0mIGbsRZDbRLCf8yPs';
let map=null,layer=null,over=null,mapsUp;const mapsReady=new Promise(r=>mapsUp=r);
window.gm_authFailure=()=>{$('map').innerHTML='<p class="nomap">The map isn\'t loading right now. The list still works.</p>';map=null;document.body.classList.remove('rate')};
window.startMap=()=>{const G=google.maps;mapsUp();
 map=new G.Map($('map'),{center:at(SHOPS.find(s=>s.id===shown))||{lat:HOME[0],lng:HOME[1]},zoom:15,disableDefaultUI:true,zoomControl:true,zoomControlOptions:{position:G.ControlPosition.RIGHT_TOP},
  gestureHandling:'greedy',clickableIcons:false,styles:[{featureType:'poi.business',stylers:[{visibility:'off'}]}]});
 layer=document.createElement('div');over=new G.OverlayView();
 over.onAdd=()=>over.getPanes().overlayMouseTarget.append(layer);over.onRemove=()=>layer.remove();over.draw=pins;over.setMap(map);map.addListener('idle',pins);
 if(phone.matches)G.event.addListenerOnce(map,'idle',()=>{const s=SHOPS.find(x=>x.id===active);s&&show(s)})};
const at=s=>s&&{lat:s.lat,lng:s.lng};
function fitAll(){if(!map||!rows.length)return;const b=new google.maps.LatLngBounds();rows.forEach(r=>b.extend(at(r.s)));
 google.maps.event.addListenerOnce(map,'bounds_changed',()=>{if(map.getZoom()>15)map.setZoom(15)});map.fitBounds(b,40)}
// Is the shop on screen? pad widens (or, if negative, narrows) the view by that share of its size.
function inView(s,pad){const b=map.getBounds();if(!b)return false;const n=b.getNorthEast(),w=b.getSouthWest(),y=(n.lat()-w.lat())*pad,x=(n.lng()-w.lng())*pad;
 return s.lat<n.lat()+y&&s.lat>w.lat()-y&&s.lng<n.lng()+x&&s.lng>w.lng()-x}
function pins(){
 const proj=map&&over.getProjection();if(!proj||!map.getBounds())return;layer.textContent='';const used=[];
 const add=(s,p,html,cls,[w,h],z,label)=>{const m=document.createElement('button');m.className='pin '+cls;m.textContent=html;m.title=label;m.setAttribute('aria-label',label);
  m.style.cssText=`left:${p.x-w/2}px;top:${p.y-h/2}px;width:${w}px;height:${h}px;z-index:${z+1000}`;let d=null;
  m.onpointerdown=e=>{d=[e.clientX,e.clientY]};m.onclick=e=>{if(d&&e.detail&&Math.hypot(e.clientX-d[0],e.clientY-d[1])>8)return;pick(s.id,true)};
  google.maps.OverlayView.preventMapHitsFrom(m);layer.append(m)};
 const xy=s=>proj.fromLatLngToDivPixel(new google.maps.LatLng(s.lat,s.lng));
 rest.forEach(r=>inView(r.s,.2)&&add(r.s,xy(r.s),'','none',[12,12],-900,r.s.name+', no price to compare yet'));
 [...rows].sort((a,b)=>(b.s.id===active)-(a.s.id===active)).forEach((r,i)=>{
  if(!inView(r.s,.2))return;
  const p=xy(r.s),w=usd(r.price).length*9+20,on=r.s.id===active;
  const free=on||!used.some(q=>Math.abs(q.x-p.x)<(q.w+w)/2+2&&Math.abs(q.y-p.y)<30);if(free)used.push({x:p.x,y:p.y,w});
  add(r.s,p,free?usd(r.price):'',`t${tier(r)}${r.src!=='shop'?' dash':''}${Array.isArray(r.size)?' square':''}${on?' on':''}${free?'':' dot'}`,free?[w,28]:[18,18],on?2000:free?1000-i:-i,`${r.s.name}, ${usd(r.price)}${r.c!=null?', '+ct(r.c)+' per square inch':''}`)})}
function mark(){document.querySelectorAll('.shop').forEach(b=>b.classList.toggle('on',b.dataset.shop===active))}
// On phones the card covers the bottom of the map, so a pin down there counts as hidden.
function covered(s){const b=phone.matches&&map.getBounds();if(!b)return false;const n=b.getNorthEast().lat(),w=b.getSouthWest().lat();return s.lat<w+(n-w)*.42}
function show(s){if(map&&(!inView(s,-.15)||covered(s))){map.setCenter(at(s));if(map.getZoom()<14)map.setZoom(14)}}
let quiet=0;
function scrollCard(){const i=rows.findIndex(r=>r.s.id===active),c=$('cards').children[i];if(c){quiet=Date.now()+300;$('cards').scrollLeft=c.offsetLeft-($('cards').clientWidth-c.offsetWidth)/2}}
function pick(id,fromMap){const ranked=rows.some(r=>r.s.id===id);if(ranked)active=id;pins();mark();
 if(fromMap&&phone.matches&&ranked)return scrollCard();location.hash=id}
/* shop details */
const tel=p=>p.replace(/\D/g,'');
function details(){
 const s=SHOPS.find(x=>'#'+x.id===location.hash),d=$('detail');if(s)setFilterOpen(false);
 if(!s){const was=shown;shown=null;d.hidden=true;document.body.classList.remove('open');if(was){document.querySelector(`#list .row[data-id="${was}"]`)?.focus({preventScroll:true})}return}
 shown=s.id;if(rows.some(r=>r.s.id===s.id)){active=s.id;mark()}show(s);pins();window.track&&track('view_shop',{shop:s.id});
 const q=encodeURIComponent(`${s.name} ${s.address} Brooklyn NY`),pies=s.pies.map(p=>({...p,sq:area(p.size)})).sort((a,b)=>a.price/a.sq-b.price/b.sq),b=pies[0];
 d.innerHTML=`<button id="close">← All shops</button><h2 tabindex="-1">${esc(s.name)}</h2><p class="muted">${esc(s.hood)} · ${s.styles.map(esc).join(', ')}</p>${s.pick?`<p class="note"><span class="pick">Worth it</span> ${esc(s.pick)}</p>`:''}
 ${b?`<div class="hero t${((c)=>c<10?0:c<14?1:2)(cents(b.price,b.sq))}">${pic(b.size,5.6)}<div><strong>${usd(b.price)}</strong><b>${ct(cents(b.price,b.sq))} per sq in</b><span>${esc(b.label)}, ${sizeText(b.size)}</span><span>Feeds about ${feeds(b.sq)}</span></div></div>`:`<div class="in" style="padding-bottom:0"><p class="note">${s.priceText?esc(s.priceText)+'. ':''}We can't compare its pies yet: ${s.priceText?'no confirmed size':'no price and size'}.</p></div>`}
 <div id="google" aria-live="polite"></div><div class="in">${unpriced(s)?reportForm(s):''}${pies.length>1?`<ul class="sizes">${pies.slice(1).map(p=>`<li><span>${esc(p.label)}, ${sizeText(p.size)}</span><span><b>${usd(p.price)}</b> · ${ct(cents(p.price,p.sq))}</span></li>`).join('')}</ul>`:''}
 ${s.slice?`<p>Plain slice: <b>${usd(s.slice.price)}</b>${s.slice.src!=='shop'?' (third party)':''}</p>`:''}
 <div class="acts">${(s.order||[]).map(([n,u],i)=>`<a class="btn${i?' alt':''}" target="_blank" rel="noopener" href="${esc(u)}">${n.startsWith('Shop')?'Order from the shop':'Order on '+esc(n)}</a>`).join('')}<span id="call">${s.phone?`<a class="btn alt" href="tel:+1${tel(s.phone)}">Call ${esc(s.phone)}</a>`:''}</span></div>
 ${s.order?'':'<p class="muted">No online ordering link on file.</p>'}
 <h3>Where</h3><p>${esc(s.address)}, Brooklyn<br><a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${q}">Directions</a> · <a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${q}">Google reviews</a> · <a href="/shops/${s.id}">Page to share</a></p>
 <p class="muted">${b&&b.src!=='shop'?`Price source: ${SRC[b.src].toLowerCase()}. Check before you go. `:''}${s.note?esc(s.note)+' ':''}${s.url?`<a target="_blank" rel="noopener" href="${esc(s.url)}">Price source</a>`:''}</p>${unpriced(s)?'':reportForm(s)}${tipHtml('shop')}</div>`;wireReport($('report'));
 d.hidden=false;d.scrollTop=0;document.body.classList.add('open');$('close').onclick=()=>{history.replaceState(null,'',location.pathname);details()};d.querySelector('h2').focus({preventScroll:true});live(s)}
// Google's own ratings box (Places UI Kit). We only ever store the place ID; Google draws and owns the rest.
async function live(s){
 if(!s.placeId)return;
 try{await mapsReady;await google.maps.importLibrary('places');if(shown!==s.id)return;
  const box=document.createElement('gmp-place-details-compact');box.setAttribute('orientation','horizontal');
  box.innerHTML=`<gmp-place-details-place-request place="${esc(s.placeId)}"></gmp-place-details-place-request><gmp-place-content-config><gmp-place-rating></gmp-place-rating><gmp-place-open-now-status></gmp-place-open-now-status><gmp-place-attribution light-scheme-color="black"></gmp-place-attribution></gmp-place-content-config>`;
  box.addEventListener('gmp-error',()=>box.remove());$('google').replaceChildren(box)}catch(e){}}
// The same ratings in the list and on the map's cards. Each box is one billed request against a daily cap,
// so a shop's rating loads only once its row has stayed on screen, and the box is kept for the rest of the visit.
const boxes=new Map(),waits=new Map();let misses=0;
const seen=new IntersectionObserver(es=>es.forEach(e=>{const t=e.target,id=t.dataset.shop;clearTimeout(waits.get(t));
 if(e.isIntersecting)waits.set(t,setTimeout(()=>rate(t,id),boxes.has(id)?0:400))}),{threshold:.5});
function watch(){seen.disconnect();waits.forEach(clearTimeout);waits.clear();if(!phone.matches)document.querySelectorAll('#list .shop').forEach(x=>seen.observe(x))}
async function rate(t,id){
 const slot=t.querySelector('.gr'),s=SHOPS.find(x=>x.id===id);if(!slot||!s||!s.placeId||phone.matches||misses>2||!document.body.classList.contains('rate'))return;
 try{await mapsReady;await google.maps.importLibrary('places')}catch(e){return}
 if(!t.isConnected||phone.matches)return;let box=boxes.get(id);if(box&&box.parentNode===slot)return;
 if(!box){box=document.createElement('gmp-place-details-compact');box.setAttribute('orientation','horizontal');box.setAttribute('truncation-preferred','');
  box.innerHTML=`<gmp-place-details-place-request place="${esc(s.placeId)}"></gmp-place-details-place-request><gmp-place-content-config><gmp-place-rating></gmp-place-rating><gmp-place-attribution light-scheme-color="black"></gmp-place-attribution></gmp-place-content-config>`;
  box.addEventListener('gmp-load',()=>misses=0);box.addEventListener('gmp-error',()=>{box.remove();boxes.delete(id);if(++misses>2)document.body.classList.remove('rate')});boxes.set(id,box)}
 slot.replaceChildren(box)}
/* controls */
/* mobile filters: one shared set of controls, never duplicated */
const filterBar=document.querySelector('.filters');
let locating=false,locMessageTimer=null,locationRequest=0;
function updateFilterUI(){
 const n=Number($('sort').value!=='value')+Number(Boolean($('style').value))+Number(Boolean($('hood').value))+Number($('picks').checked);
 $('filter-label').textContent=n?'Filters ('+n+')':'Filters';
 $('near-toggle').setAttribute('aria-pressed',String($('sort').value==='near'&&Boolean(me)));
}
function setFilterOpen(open,restore=false){
 if(open){const menu=$('site-menu');if(menu)menu.open=false;}
 filterBar.classList.toggle('filters-open',open);
 $('filter-toggle').setAttribute('aria-expanded',String(open));
 if(restore)$('filter-toggle').focus();
}
function locationStatus(message){clearTimeout(locMessageTimer);$('location-status').textContent=message;$('location-status').hidden=!message;if(message)locMessageTimer=setTimeout(()=>$('location-status').hidden=true,5000);}
$('filter-toggle').onclick=()=>setFilterOpen(!filterBar.classList.contains('filters-open'));
$('filter-close').onclick=$('filter-done').onclick=()=>setFilterOpen(false,true);
$('filter-reset').onclick=()=>{locationRequest++;locating=false;$('sort').value='value';$('style').value='';$('hood').value='';$('picks').checked=false;locationStatus('');render(true);};
$('near-toggle').onclick=()=>{setFilterOpen(false);if($('sort').value==='near'){locationRequest++;locating=false;$('sort').value='value';locationStatus('');render();}else{$('sort').value='near';$('sort').onchange();}};
$('site-menu')?.addEventListener('toggle',()=>{if($('site-menu').open)setFilterOpen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&filterBar.classList.contains('filters-open'))setFilterOpen(false,true)});
document.addEventListener('pointerdown',e=>{if(filterBar.classList.contains('filters-open')&&!filterBar.contains(e.target))setFilterOpen(false)});
phone.addEventListener('change',()=>{setFilterOpen(false);watch();if(phone.matches)document.querySelectorAll('#list .gr').forEach(n=>n.replaceChildren());});

document.addEventListener('click',e=>{const b=e.target.closest('.row[data-id]');if(!b||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();pick(b.dataset.id)});
$('list').addEventListener('mouseover',e=>{if(phone.matches)return;const b=e.target.closest('.row[data-id]');if(b&&b.dataset.id!==active&&rows.some(r=>r.s.id===b.dataset.id)){active=b.dataset.id;pins();mark()}});
$('cards').addEventListener('scroll',()=>{if(Date.now()<quiet||!$('cards').clientWidth)return;clearTimeout(scrollCard.t);scrollCard.t=setTimeout(()=>{const c=$('cards');if(!c.clientWidth)return;const mid=c.scrollLeft+c.clientWidth/2,i=[...c.children].findIndex(x=>x.offsetLeft+x.offsetWidth+6>mid),r=rows[i];if(r&&r.s.id!==active){active=r.s.id;show(r.s);pins();mark()}},90)});
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',x===b));render(true)});
$('style').onchange=$('hood').onchange=$('picks').onchange=()=>render(true);
$('sort').onchange=()=>{const request=++locationRequest;locating=false;if($('sort').value!=='near'||me){locationStatus('');return render()}
 const no=()=>{if(request!==locationRequest)return;locating=false;$('sort').value='value';render();locationStatus('Location is off. Showing best value.');};
 if(!navigator.geolocation)return no();locating=true;updateFilterUI();locationStatus('Finding you…');
 navigator.geolocation.getCurrentPosition(p=>{if(request!==locationRequest)return;locating=false;me=[p.coords.latitude,p.coords.longitude];active=null;render();locationStatus('Sorted by distance');if(rows[0])show(rows[0].s)},no,{timeout:10000})};
$('switch').onclick=()=>{const v=document.body.dataset.view==='map'?'list':'map';document.body.dataset.view=v;$('switch').textContent=v==='map'?'Show list':'Show map';if(v==='map'){pins();scrollCard()}};
addEventListener('hashchange',details);
render();active=rows.find(r=>Math.abs(r.s.lat-HOME[0])<.012&&Math.abs(r.s.lng-HOME[1])<.015)?.s.id||active;pins();mark();scrollCard();details();
{const g=document.createElement('script');g.async=true;g.onerror=()=>gm_authFailure();g.src='https://maps.googleapis.com/maps/api/js?v=weekly&loading=async&callback=startMap'+(MAPS_KEY?'&key='+MAPS_KEY:'');document.head.append(g)}
