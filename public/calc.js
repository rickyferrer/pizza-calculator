const area=s=>Array.isArray(s)?s[0]*s[1]:Math.PI*(s/2)**2;
const per100=(price,sq)=>price/sq*100;
const cents=(price,sq)=>price/sq*100; // cents per square inch, the same number as dollars per 100
const sizeText=s=>Array.isArray(s)?`${s[0]}×${s[1]} in`:`${s} in`;
const slug=n=>n.toLowerCase().replace(/&/g,'and').replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
// IDs are assigned once per physical location; do not derive them from mutable names.
const shopId=s=>s.id;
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
const dirHtml=list=>[...new Set(list.map(s=>s.hood))].map(h=>`<h2 id="${slug(h)}">${esc(h)}</h2><ul class="grid">`+list.filter(s=>s.hood===h).map(s=>{const b=best(s);return`<li><b><a href="/shops/${shopId(s)}">${esc(s.name)}</a></b><div class="muted">${esc(s.address)}</div><div>${s.styles.map(x=>`<span class="tag">${esc(x)}</span>`).join(' ')}</div>${b?`<div><strong>${usd(b.price)}</strong> ${esc(b.label)}, ${sizeText(b.size)} · ${ct(b.c)} per sq in</div>`:s.priceText?`<div>${esc(s.priceText)}</div>`:''}${s.slice?`<div><strong>${usd(s.slice.price)}</strong> plain slice</div>`:''}</li>`}).join('')+'</ul>').join('')||'<p>No matches.</p>';
// Tip jar. Paste the public tip page address here (for example https://ko-fi.com/yourname). While it's empty, no tip button shows anywhere.
const TIP='https://buy.stripe.com/cNi6oB3gw6eNaaEa6GeIw00';
const tipHtml=(where,u=TIP)=>u?`<div class="tip"><p><b>Did this save you a few bucks?</b> Brooklyn Pizza Index is a one-person project.</p><a class="btn" href="${esc(u)}" target="_blank" rel="noopener" data-tip="${where}"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M10 19 1.5 5.5Q10 0 18.5 5.5Z"/></svg>Buy me a slice</a></div>`:'';
// No pie size and no slice price: nothing to rank, so we ask visitors instead.
const unpriced=s=>!s.pies.length&&!s.slice;
const reportForm=s=>{const ask=unpriced(s),opts=[...s.pies.map(p=>`${p.label}, ${sizeText(p.size)}`),...(s.pies.length?[]:['Large plain pie']),'Plain slice','Something else'];
 const f=`<form id="report" data-shop="${shopId(s)}"><p>${ask?`Tell us what a plain pie costs and how big it is, and we'll add ${esc(s.name)} to the ranking. We check reports first.`:'Just saw the menu? Tell us what it says. We check reports before changing anything.'}</p>
 <label>What<select name="item">${opts.map(o=>`<option>${esc(o)}</option>`).join('')}</select></label>
 <label>${ask?'Price':'Price now'} ($)<input name="price" type="number" inputmode="decimal" min="0.5" max="200" step="0.01"></label>
 <label>Size, if you know it<input name="size" maxlength="30" placeholder="18 in"></label>
 <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
 <button class="btn alt">Send</button><p id="sent" role="status"></p></form>`;
 return ask?`<div class="fix ask"><h3>Been here lately?</h3>${f}</div>`:`<details class="fix"><summary>Wrong price?</summary>${f}</details>`};
if(typeof module!=='undefined')module.exports={TIP,tipHtml,unpriced,reportForm,area,per100,cents,sizeText,slug,shopId,esc,usd,ct,pic,best,dirHtml};
