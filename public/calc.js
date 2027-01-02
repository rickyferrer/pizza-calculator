// Serving estimates are planning assumptions, not restaurant-provided serving counts.
const SERVING_AREAS=Object.freeze({light:50,normal:60,hungry:90});
const servingCount=sq=>Math.max(1,Math.floor(sq/SERVING_AREAS.normal));
const pizzaQuantity=(sq,people,appetite=SERVING_AREAS.normal)=>Math.ceil(people*appetite/sq);
const pizzaCountLabel=n=>n+' '+(n===1?'pie':'pies');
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
const dirHtml=list=>[...new Set(list.map(s=>s.hood))].map(h=>'<h2 id="'+slug(h)+'">'+esc(h)+'</h2><ul class="grid directory-grid">'+list.filter(s=>s.hood===h).map(s=>{
 const p=best(s),u='/shops/'+shopId(s),q=encodeURIComponent(s.name+' '+s.address+' Brooklyn NY'),maps='https://www.google.com/maps/search/?api=1&amp;query='+q+(s.placeId?'&amp;query_place_id='+encodeURIComponent(s.placeId):'');
 const priceText=s.priceText||'',single=!p&&!s.slice&&/^\$\d+(?:\.\d{1,2})?\s+/.test(priceText)&&(priceText.match(/\$/g)||[]).length===1?priceText.match(/^(\$\d+(?:\.\d{1,2})?)\s+(.+)$/):null;
 const right=p?'<strong class="directory-amount">'+usd(p.price)+'</strong><span>'+esc(sizeText(p.size))+' pie</span><span>'+ct(p.c)+'/in²</span>':s.slice?'<strong class="directory-amount">'+usd(s.slice.price)+'</strong><span>Listed slice</span>':single?'<strong class="directory-amount">'+esc(single[1])+'</strong><span>'+esc(single[2])+'</span>':'<span class="directory-price-missing">'+(priceText?'Menu prices':'Price unavailable')+'</span>';
 const extra=(p&&s.slice?'<div class="directory-extra-price">'+usd(s.slice.price)+' listed slice</div>':'')+(!p&&!single&&priceText?'<div class="directory-extra-price">'+esc(priceText)+'</div>':'');
 return '<li class="directory-entry"><div class="directory-info"><div class="directory-heading"><b class="directory-name"><a href="'+esc(u)+'">'+esc(s.name)+'</a></b><div class="directory-rating" data-rating-shop="'+esc(s.id)+'"'+(s.placeId?' data-rating-ready="true"':'')+'></div></div><div class="directory-address">'+esc(s.address)+'</div><div class="directory-styles">'+s.styles.map(esc).join(' · ')+'</div><a class="directory-rating-fallback" target="_blank" rel="noopener" href="'+maps+'">Google reviews ↗</a></div><div class="directory-price-column">'+right+'<a class="directory-details" href="'+esc(u)+'" aria-label="Pizza prices and details for '+esc(s.name)+'">Details <span aria-hidden="true">›</span></a></div>'+extra+'</li>';
 }).join('')+'</ul>').join('')||'<p>No matches.</p>';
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
 return ask?`<div class="fix ask"><h3>Report a price or size</h3>${f}</div>`:`<details class="fix"><summary>Report a price update</summary>${f}</details>`};

// Shared, server-renderable restaurant detail content. Source and rank scope are explicit.
const pieLabel=p=>String(p.label).replace(/^\d+(?:\.\d+)?-inch\s+/i,'')+' · '+sizeText(p.size);
const priceSource=p=>p.src==='shop'?'Shop menu':p.src==='estimate'?'Estimated dimensions':'Outside listing';
const detailPies=s=>s.pies.map(p=>({...p,sq:area(p.size),c:cents(p.price,area(p.size))})).filter(p=>p.sq>0&&p.price>0).sort((a,b)=>a.c-b.c);
const detailIcon=name=>{const d={back:'M19 12H5m7-7-7 7 7 7',share:'M12 16V3m-5 5 5-5 5 5M5 12v8h14v-8',directions:'m3 11 18-8-8 18-2-8-8-2',phone:'M6 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c0 1-1 2-3 2C10 21 3 14 3 6c0-2 1-3 3-3',compare:'M4 7h16m-4-4 4 4-4 4M20 17H4m4-4-4 4 4 4',map:'m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15'};return '<svg viewBox="0 0 24 24" aria-hidden="true" class="detail-icon"><path d="'+d[name]+'"/></svg>'};
const geoMiles=(a,b)=>{const r=Math.PI/180;return 3959*Math.hypot((a.lng-b.lng)*r*Math.cos((a.lat+b.lat)*r/2),(a.lat-b.lat)*r)};
function detailStats(s,b,shops){
 if(!b)return '';
 // Compare the selected pizza against the best eligible option at each distinct physical shop.
 // Use one consistent ranking for every restaurant, regardless of price source.
 const ranked=shops.flatMap(x=>{const p=detailPies(x)[0];return p?[{s:x,p}]:[]});
 const hood=ranked.filter(r=>r.s.hood===s.hood);
 const ranks=list=>1+list.filter(r=>r.s.id!==s.id&&r.p.c<b.c-1e-9).length;
 const rate=ranked.map(r=>r.p.c).sort((a,b)=>a-b),i=Math.floor(rate.length/2),median=rate.length%2?rate[i]:(rate[i-1]+rate[i])/2;
 const diff=median>0?Math.round((1-b.c/median)*100):0,people=servingCount(b.sq);
 const stat=(v,l)=>'<div><strong>'+v+'</strong><span>'+esc(l)+'</span></div>';
 return '<div class="value-stats">'+stat('#'+ranks(ranked)+' / '+ranked.length,'Brooklyn value rank')+stat('#'+ranks(hood)+' / '+hood.length,s.hood+' rank')+stat(usd(b.price/people),'Per person · '+people+(people===1?' person':' people'))+stat(Math.abs(diff)+'%',diff>=0?'Below typical value rate':'Above typical value rate')+'</div><p class="detail-small">Rank and median use each location’s best listed pie. Surface area, not taste or weight.</p>';
}
const compactTip=()=>TIP?'<div class="detail-tip"><span>Support independent pizza research.</span><a class="btn alt" href="'+esc(TIP)+'" target="_blank" rel="noopener" data-tip="shop">Buy me a slice</a></div>':'';
function nearbyOptions(s,shops){
 const local=shops.filter(x=>x.id!==s.id&&detailPies(x).length);
 return local.sort((a,b)=>Number(b.hood===s.hood)-Number(a.hood===s.hood)||geoMiles(s,a)-geoMiles(s,b)||a.name.localeCompare(b.name)).slice(0,4);
}
function detailBody(s,shops,checked,inMap=false){
 const pies=detailPies(s),b=pies[0],q=encodeURIComponent(s.name+' '+s.address+' Brooklyn NY'),near=nearbyOptions(s,shops),heading=inMap?'h2':'h1',sub=inMap?'h3':'h2',shareUrl='https://bkpizzaindex.com/shops/'+s.id;
 const section=(title,content,id='')=>'<section class="shop-section"'+(id?' id="'+id+'"':'')+'><'+sub+'>'+title+'</'+sub+'>'+content+'</section>';
 const action=(label,href,icon,external=false)=>'<a class="detail-action" href="'+esc(href)+'"'+(external?' target="_blank" rel="noopener"':'')+'>'+detailIcon(icon)+'<span>'+esc(label)+'</span></a>';
 const orders=(s.order||[]).map(([n,u],i)=>'<a class="btn'+(i?' alt':'')+'" target="_blank" rel="noopener" href="'+esc(u)+'">'+esc(n.startsWith('Shop')?'Order from the shop':'Order on '+n)+'</a>').join('');
 const srcNote=p=>p.src==='shop'?'Direct restaurant menu. Confirm current price before ordering.':p.src==='estimate'?'Size is estimated; value is approximate.':'Outside listing; pickup price may differ.';
 const hero=b?'<div class="hero detail-hero t'+(b.c<10?0:b.c<14?1:2)+'">'+'<div><span class="hero-item">'+esc(pieLabel(b))+'</span><strong>'+usd(b.price)+'</strong><b>'+(b.src==='estimate'?'Approx. ':'')+ct(b.c)+' per sq in</b><span>Feeds about '+servingCount(b.sq)+(servingCount(b.sq)===1?' person':' people')+'</span></div></div>':s.slice?'<div class="hero detail-hero t1"><div><span>Plain slice</span><strong>'+usd(s.slice.price)+'</strong><span>Slice size unknown</span></div></div>':'<div class="detail-unpriced"><b>Whole-pie value not yet available.</b><p>'+esc(s.priceText||'We need a price and confirmed size to calculate value.')+'</p></div>';
 const back=inMap?'<button id="close" class="detail-back" type="button">'+detailIcon('back')+' Back to results</button>':'<a class="detail-back" href="/#'+esc(s.id)+'">'+detailIcon('map')+' Explore on map</a>';
 const top='<div class="detail-top">'+back+'<button type="button" class="detail-share" data-share="'+esc(shareUrl)+'" data-share-title="'+esc(s.name+' | Brooklyn Pizza Index')+'" aria-label="Share restaurant">'+detailIcon('share')+'</button></div><p class="share-status detail-small" role="status" hidden></p><'+heading+' class="detail-name" tabindex="-1">'+esc(s.name)+'</'+heading+'><p class="detail-address">'+esc(s.address)+' · '+esc(s.hood)+'</p><p class="detail-styles">'+s.styles.map(esc).join(' · ')+'</p>';
 const other=pies.slice(1).map(p=>'<li><span><b>'+esc(pieLabel(p))+'</b></span><span><b>'+usd(p.price)+'</b><small>'+ct(p.c)+'/in²</small></span></li>').join('')+(s.slice&&b?'<li><span><b>Plain slice</b></span><b>'+usd(s.slice.price)+'</b></li>':'');
 const options=(other||s.priceText)?section('Other menu options',(other?'<ul class="detail-menu-list">'+other+'</ul>':'')+(s.priceText?'<p class="detail-small">'+esc(s.priceText)+'</p>':'')):'';
 const planner=b?section('Plan pizza night','<div class="shop-planner" data-shop-plan><label>Pizza<select data-plan-pie>'+pies.map((p,i)=>'<option value="'+i+'" data-price="'+p.price+'" data-area="'+p.sq+'">'+esc(pieLabel(p))+' — '+usd(p.price)+'</option>').join('')+'</select></label><div class="planner-controls"><label>People<input type="number" data-plan-people min="1" max="50" value="4" inputmode="numeric"></label><label>Appetite<select data-plan-appetite><option value="'+SERVING_AREAS.light+'">Light</option><option value="'+SERVING_AREAS.normal+'" selected>Normal</option><option value="'+SERVING_AREAS.hungry+'">Hungry</option></select></label></div><div class="planner-result" role="status" aria-live="polite"><div><small>Recommended order</small><strong data-plan-count>'+pizzaCountLabel(pizzaQuantity(b.sq,4))+'</strong></div><div><small>Estimated subtotal</small><strong data-plan-total>'+usd(pizzaQuantity(b.sq,4)*b.price)+'</strong><small data-plan-person>'+usd(pizzaQuantity(b.sq,4)*b.price/4)+' per person</small></div></div><p class="detail-small" data-plan-source>Estimated servings based on appetite and surface area; excludes taxes, fees and tip.</p></div>'):'';
 const compareRows=near.map(x=>{const p=detailPies(x)[0];return '<li><a href="/shops/'+esc(x.id)+'"'+(inMap?' data-detail-shop="'+esc(x.id)+'"':'')+'><span class="compare-pie">'+pic(p.size,2.1)+'</span><span class="compare-name"><b>'+esc(x.name)+'</b><small>'+esc(x.hood)+' · '+esc(sizeText(p.size))+'</small></span><span class="compare-cost"><b>'+usd(p.price)+'</b><small>'+ct(p.c)+'/in²</small></span></a></li>'}).join('');
 const compare=near.length?section('Compare nearby pizza','<p class="detail-small">Same neighborhood first, then nearby locations. Each shop’s best listed pie. Pizza styles may differ.</p>'+(b?'<div class="compare-current">This shop: <b>'+usd(b.price)+' · '+ct(b.c)+'/in²</b></div>':'')+'<ul class="detail-compare-list">'+compareRows+'</ul>','nearby-comparisons'):'';
 const actions='<div class="detail-order">'+(orders||'<p class="detail-small">No online ordering link on file.</p>')+'</div><div class="detail-actions">'+action('Directions','https://www.google.com/maps/dir/?api=1&destination='+q,'directions',true)+(s.phone?action('Call','tel:+1'+s.phone.replace(/\D/g,''),'phone'):'')+(near.length?'<a class="detail-action" href="#nearby-comparisons" data-compare-jump>'+detailIcon('compare')+'<span>Compare</span></a>':'')+'</div>';
 const refs=[...new Set([...pies.map(p=>p.sourceUrl),s.slice?.sourceUrl,s.url].filter(Boolean))];
 const sourceLinks=refs.map((u,i)=>'<li><a href="'+esc(u)+'" target="_blank" rel="noopener">Price reference '+(i+1)+'</a></li>').join('');
 const dates=[...new Set([...pies.map(p=>p.checkedAt),s.slice?.checkedAt].filter(Boolean))];
 const observations=[...pies.map(p=>'<li>'+esc(pieLabel(p))+' — '+esc(priceSource(p))+'. '+esc(srcNote(p))+'</li>'),...(s.slice?['<li>Plain slice — '+esc(priceSource(s.slice))+'.</li>']:[])].join('');
 const sources='<details class="detail-disclosure"><summary>Price sources &amp; corrections</summary><div><p class="detail-small">Dataset: '+esc(checked)+'. '+(dates.length?'Individual observations: '+esc(dates.join(', '))+'. ':'Individual observation dates may be unknown. ')+esc(s.note||'Confirm prices before ordering.')+'</p>'+(observations?'<ul>'+observations+'</ul>':'')+(sourceLinks?'<ul>'+sourceLinks+'</ul>':'')+reportForm(s)+'</div></details>';
 return '<div class="shop-detail-content">'+top+(s.pick?'<p class="detail-pick"><b>Worth it:</b> '+esc(s.pick)+'</p>':'')+hero+actions+detailStats(s,b,shops)+options+planner+section('Restaurant information','<p>'+esc(s.address)+', Brooklyn, NY</p>'+(inMap?'<div id="google" aria-live="polite"></div>':'')+'<p><a class="detail-link" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&amp;query='+q+'">Google reviews &amp; hours ↗</a></p>')+compare+sources+compactTip()+'</div>';
}

if(typeof module!=='undefined')module.exports={TIP,tipHtml,unpriced,reportForm,area,per100,cents,sizeText,slug,shopId,esc,usd,ct,pic,best,dirHtml,detailBody,detailPies,SERVING_AREAS,servingCount,pizzaQuantity,pizzaCountLabel};
