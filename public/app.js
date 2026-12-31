const $=id=>document.getElementById(id),esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SRC={shop:'Shop',third:'Third party',estimate:'Estimate'},tag=s=>`<span class="tag ${s}">${SRC[s]}</span>`;
let mode='pie';
const map=window.L&&L.map('map').setView([40.668,-73.96],11.5);
if(map)L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'}).addTo(map);
const layer=map&&L.layerGroup().addTo(map);
for(const [id,all,vals] of [['style','All styles',SHOPS.flatMap(s=>s.styles)],['hood','All of Brooklyn',SHOPS.map(s=>s.hood)]])
 $(id).innerHTML=`<option value="">${all}</option>`+[...new Set(vals)].sort().map(v=>`<option>${esc(v)}</option>`).join('');
$('checked').textContent=CHECKED;
const shops=()=>SHOPS.filter(s=>(!$('style').value||s.styles.includes($('style').value))&&(!$('hood').value||s.hood===$('hood').value));
const ok=src=>!$('shoponly').checked||src==='shop';
const pies=s=>s.pies.filter(p=>ok(p.src)&&(!$('style').value||p.style===$('style').value)).map(p=>({...p,sq:area(p.size),v:per100(p.price,area(p.size))}));
function row(s){
 if(mode==='pie'){const p=pies(s).sort((a,b)=>a.v-b.v)[0];
  return p?{s,v:p.v,big:`$${p.v.toFixed(2)}<small>per 100 sq in</small>`,pop:`$${p.v.toFixed(2)} per 100 sq in`,line:`${esc(p.label)}: $${p.price.toFixed(2)}, ${sizeText(p.size)} ${tag(p.src)}`}
          :{s,v:null,big:'Not ranked',pop:'Not ranked',line:esc(s.priceText||'Price not confirmed')}}
 const sl=s.slice;if(!sl||!ok(sl.src))return{s,v:null,big:'No slice price',pop:'No slice price',line:''};
 const r=s.pies.find(p=>!Array.isArray(p.size));
 return{s,v:sl.price,big:`$${sl.price.toFixed(2)}<small>a slice</small>`,pop:`$${sl.price.toFixed(2)} a slice`,line:(r?`Roughly $${per100(sl.price,area(r.size)/8).toFixed(2)} per 100 sq in if it is 1/8 of the ${r.size}-inch pie `:'Slice size unknown ')+tag(sl.src)}}
let marks=[];
function render(){
 const rows=shops().map(row).sort((a,b)=>(a.v??1e9)-(b.v??1e9)||a.s.name.localeCompare(b.s.name));
 const n=rows.filter(r=>r.v!=null).length;
 $('count').textContent=`${rows.length} shops, ${n} ranked, ${mode==='pie'?'best value first':'cheapest slice first'}`;
 $('list').innerHTML=rows.map((r,i)=>`<li tabindex="0" data-i="${i}" class="${r.v==null?'none':''}"><div><b>${r.v!=null?(i+1)+'. ':''}${esc(r.s.name)}</b><div class="muted">${esc(r.s.hood)} · ${esc(r.s.address)}</div><div>${r.line}</div>${r.s.note?`<div class="muted">${esc(r.s.note)}</div>`:''}${r.s.url?`<a href="${r.s.url}" target="_blank" rel="noopener">Source</a>`:''}</div><div class="val">${r.big}</div></li>`).join('')||'<li>Nothing matches. Loosen a filter.</li>';
 if(map){layer.clearLayers();marks=rows.map(r=>L.circleMarker([r.s.lat,r.s.lng],{radius:8,color:'#22160f',weight:2,fillOpacity:1,fillColor:r.v==null?'#bbaa99':'#d7371f'}).bindPopup(`<b>${esc(r.s.name)}</b><br>${esc(r.s.address)}<br>${r.pop}${r.s.exact?'':'<br><i>Approximate pin</i>'}`).addTo(layer));
  if(marks.length)map.fitBounds(L.featureGroup(marks).getBounds().pad(.1),{maxZoom:15,animate:false});
  $('list').querySelectorAll('li[data-i]').forEach(li=>li.onclick=li.onkeydown=e=>{if(e.target.tagName==='A'||(e.key&&e.key!=='Enter'))return;const m=marks[li.dataset.i];map.setView(m.getLatLng(),15);m.openPopup()})}
 plan();own()}
function plan(){
 const need=Math.max(1,+$('people').value||1)*+$('appetite').value;
 const o=shops().flatMap(s=>pies(s).map(p=>{const q=Math.ceil(need/p.sq);return{s,p,q,total:q*p.price}})).sort((a,b)=>a.total-b.total);
 const seen=new Set(),top=o.filter(x=>!seen.has(x.s.name)&&seen.add(x.s.name)).slice(0,3);
 $('plan').innerHTML=top.length?'<ol>'+top.map(x=>`<li><b>${esc(x.s.name)}</b>: ${x.q} × ${esc(x.p.label)} (${sizeText(x.p.size)}), <b>$${x.total.toFixed(2)}</b> ${tag(x.p.src)}</li>`).join('')+'</ol>':'<p>No measured pies match these filters yet.</p>'}
function own(){
 const k=$('shape').value,a=+$('a').value,b=+$('b').value,p=+$('price').value;
 $('bw').hidden=k==='round';$('la').textContent={round:'Diameter (in)',rect:'Length (in)',slice:'Tip to crust (in)'}[k];$('lb').textContent=k==='slice'?'Crust width (in)':'Width (in)';
 const sq=k==='round'?area(a):k==='rect'?a*b:a*b/2;
 if(!(sq>0&&p>0)){$('yours').textContent='Enter a size and a price.';return}
 const v=per100(p,sq),all=SHOPS.flatMap(s=>s.pies.map(x=>per100(x.price,area(x.size))));
 $('yours').textContent=`${sq.toFixed(0)} sq in, $${v.toFixed(2)} per 100 sq in. Better value than ${all.filter(x=>x>v).length} of ${all.length} measured pies.`}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',x===b));render()});
$('style').onchange=$('hood').onchange=$('shoponly').onchange=render;$('people').oninput=$('appetite').onchange=plan;['shape','a','b','price'].forEach(i=>$(i).oninput=own);
render();
