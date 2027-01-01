const area=s=>Array.isArray(s)?s[0]*s[1]:Math.PI*(s/2)**2;
const per100=(price,sq)=>price/sq*100;
const cents=(price,sq)=>price/sq*100; // cents per square inch, the same number as dollars per 100
const sizeText=s=>Array.isArray(s)?`${s[0]}×${s[1]} in`:`${s} in`;
const slug=n=>n.toLowerCase().replace(/&/g,'and').replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const usd=n=>'$'+(Number.isInteger(n)?n:n.toFixed(2)),ct=n=>n.toFixed(1)+'¢';
// Flat drawing of the pie, to scale. Cut lines take the tile color behind it.
const pic=(size,k)=>{
 const q=Array.isArray(size),w=(q?size[1]:size)*k,h=(q?size[0]:size)*k,d=w/2;let cuts='';
 if(q)cuts=[1,2,3].map(n=>`M${w*n/4} 0V${h}`).join('')+`M0 ${h/2}H${w}`;
 else for(let a=0;a<4;a++){const x=Math.cos(a*Math.PI/4)*d,y=Math.sin(a*Math.PI/4)*d;cuts+=`M${(d-x).toFixed(1)} ${(d-y).toFixed(1)}L${(d+x).toFixed(1)} ${(d+y).toFixed(1)}`}
 return`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${q?`<rect stroke="none" width="${w}" height="${h}" rx="${h*.09}"/>`:`<circle stroke="none" cx="${d}" cy="${d}" r="${d}"/>`}<path fill="none" d="${cuts}"/></svg>`};
// The best-value measured pie a shop sells, or undefined.
const best=s=>s.pies.map(p=>({...p,sq:area(p.size),c:cents(p.price,area(p.size))})).sort((a,b)=>a.c-b.c)[0];
// Directory markup, used by the build (so the prices are in the page itself) and again when someone filters.
const dirHtml=list=>[...new Set(list.map(s=>s.hood))].map(h=>`<h2 id="${slug(h)}">${esc(h)}</h2><ul class="grid">`+list.filter(s=>s.hood===h).map(s=>{const b=best(s);return`<li><b><a href="/shops/${slug(s.name)}">${esc(s.name)}</a></b><div class="muted">${esc(s.address)}</div><div>${s.styles.map(x=>`<span class="tag">${esc(x)}</span>`).join(' ')}</div>${b?`<div><strong>${usd(b.price)}</strong> ${esc(b.label)}, ${sizeText(b.size)} · ${ct(b.c)} per sq in</div>`:s.priceText?`<div>${esc(s.priceText)}</div>`:''}${s.slice?`<div><strong>${usd(s.slice.price)}</strong> plain slice</div>`:''}</li>`}).join('')+'</ul>').join('')||'<p>No matches.</p>';
if(typeof module!=='undefined')module.exports={area,per100,cents,sizeText,slug,esc,usd,ct,pic,best,dirHtml};
