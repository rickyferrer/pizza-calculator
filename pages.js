// Writes the pages search engines and AI tools read: one per shop, one per neighborhood, a best-value answer page,
// plus the lists inside the map and directory, the sitemap and robots.txt. Everything comes from data.js.
const fs=require('fs'),path=require('path');
const {TIP,tipHtml,unpriced,reportForm,area,cents,sizeText,slug,esc,usd,ct,pic,best,dirHtml}=require('./public/calc.js');
const SITE='https://bkpizzaindex.com',NAME='Brooklyn Pizza Index';
module.exports=(out,SHOPS,CHECKED)=>{
 const ISO=new Date(CHECKED+' 12:00 UTC').toISOString().slice(0,10);
 const write=(f,t)=>{const p=path.join(out,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,t)};
 const url=s=>'/shops/'+slug(s.name),tier=c=>c<10?0:c<14?1:2;
 const ranked=SHOPS.filter(best).map(s=>({s,b:best(s)})).sort((x,y)=>x.b.c-y.b.c||x.s.name.localeCompare(y.s.name));
 const slices=SHOPS.filter(s=>s.slice).sort((a,b)=>a.slice.price-b.slice.price||a.name.localeCompare(b.name));
 const mid=ranked.length%2?ranked[ranked.length>>1].b.c:(ranked[ranked.length/2-1].b.c+ranked[ranked.length/2].b.c)/2;
 const top=ranked[0],sure=ranked.find(r=>r.b.src==='shop');
 const by={};SHOPS.forEach(s=>(by[s.hood]??=[]).push(s));
 const hoods=Object.keys(by).filter(h=>by[h].length>1).sort(),hoodUrl=h=>'/neighborhoods/'+slug(h);
 const useful=s=>s.pies.length||s.slice||s.priceText; // nothing to say about a shop yet? keep its page out of search
 const A=(h,t)=>`<a href="${h}">${esc(t)}</a>`;
 const src=x=>x==='shop'?'Shop menu':x==='estimate'?'Estimate':'Outside listing';
 const prose=l=>{l=l.replace(/^\d+-inch /,'').replace(/, (large|small)$/i,'').replace(/^(Large|Small) /,'').replace(/^(Round|Cheese|Regular|Traditional|Classic|Thin)\b/,w=>w.toLowerCase());return/\b(pie|pizza|square)$/i.test(l)?l:l+' pie'};
 const pieName=b=>`a ${sizeText(b.size).replace(' in','-inch')} ${prose(b.label)} for ${usd(b.price)}`.replace(/^a (8|11|18)(?!\d)/,'an $1');
 // the plain-words answer
 const answer=`<p class="ans">By our math, the best-value pizza in Brooklyn is at ${A(url(top.s),top.s.name)} in ${esc(top.s.hood)}: ${esc(pieName(top.b))}, or <b>${ct(top.b.c)} per square inch</b>.${top.b.src!=='shop'?' That price comes from an outside listing, so check before you go.':''}</p>`+
  (sure!==top?`<p class="ans">The best value we found on a shop's own menu is ${A(url(sure.s),sure.s.name)} in ${esc(sure.s.hood)}: ${esc(pieName(sure.b))}, or <b>${ct(sure.b.c)} per square inch</b>.</p>`:'');
 const share=(title,desc,u,type='website')=>`<meta property="og:site_name" content="${NAME}"><meta property="og:type" content="${type}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}${u}"><meta property="og:image" content="${SITE}/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Brooklyn Pizza Index"><meta name="twitter:card" content="summary_large_image">`;
 const ld=o=>`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org',...o}).replace(/</g,'\\u003c')}</script>`;
 const crumbs=list=>ld({'@type':'BreadcrumbList',itemListElement:list.map(([n,u],i)=>({'@type':'ListItem',position:i+1,name:n,item:SITE+u}))});
 const itemList=(name,list)=>ld({'@type':'ItemList',name,numberOfItems:list.length,itemListOrder:'https://schema.org/ItemListOrderAscending',itemListElement:list.map((r,i)=>({'@type':'ListItem',position:i+1,name:r.s.name,url:SITE+url(r.s)}))});
 const more=`<p>${A('/best-value-pizza-brooklyn','Best-value pizza in Brooklyn')}${A('/directory','All shops')}${A('/calculator','Pizza calculator')}${A('/privacy','Privacy')}</p><p>${hoods.map(h=>A(hoodUrl(h),h+' pizza')).join('')}</p>`;
 const foot=`<footer class="foot"><div>${tipHtml('footer')}${more}<p class="muted">Prices checked ${CHECKED}. They change, so confirm with the shop.</p></div></footer>`;
 const page=({title,desc,u,body,extra='',noindex,type})=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex?'<meta name="robots" content="noindex,follow">':`<link rel="canonical" href="${SITE}${u}">`}
<link rel="icon" href="/icon.svg?v=2" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="https://use.typekit.net/ajk5kmr.css"><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet">
${share(title,desc,u,type)}
<link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/map.css">
${extra}<script src="/ga.js" async></script></head><body>
<header class="slim"><div class="brand"><a href="/"><img src="/icon.svg?v=2" alt="">Brooklyn Pizza Index</a></div><nav><a href="/">Map</a><a href="/calculator">Calculator</a><a href="/directory">Directory</a></nav></header>
<main class="page">${body}</main>${foot}</body></html>`;
 const urls=[['/',ISO],['/best-value-pizza-brooklyn',ISO],['/directory',ISO],['/calculator',ISO]];

 // one page per shop
 for(const s of SHOPS){
  const b=best(s),rank=ranked.findIndex(r=>r.s===s)+1,u=url(s),hoodLink=by[s.hood].length>1?A(hoodUrl(s.hood),s.hood):esc(s.hood);
  const diff=b&&Math.round(Math.abs(1-b.c/mid)*100),q=encodeURIComponent(`${s.name} ${s.address} Brooklyn NY`);
  const facts=b?`${s.name} sells ${pieName(b)}, which is ${ct(b.c)} per square inch. That ranks #${rank} of the ${ranked.length} Brooklyn shops we've compared${diff>=3?`, ${diff}% ${b.c<mid?'cheaper':'pricier'} per square inch than the typical shop`:', about typical'}.`
   :s.slice?`A plain slice at ${s.name} costs ${usd(s.slice.price)}. We don't have a price and size for a whole pie yet, so it isn't in the value ranking.`
   :s.priceText?`Prices we've seen at ${s.name}: ${s.priceText}. We don't have a confirmed size, so it isn't in the value ranking.`
   :`We don't have prices for ${s.name} yet.`;
  const title=b?`${s.name} Prices: ${usd(b.price)} Pie, ${ct(b.c)} per Sq In`:s.slice?`${s.name} Prices: ${usd(s.slice.price)} Slice in ${s.hood}`:`${s.name}, ${s.hood}: Pizza Prices and Address`;
  const near=by[s.hood].filter(x=>x!==s).sort((x,y)=>(best(x)?.c??99)-(best(y)?.c??99)).slice(0,6);
  const pies=s.pies.map(p=>({...p,c:cents(p.price,area(p.size))})).sort((x,y)=>x.c-y.c);
  const unsure=(b&&b.src!=='shop')||(!b&&s.slice&&s.slice.src!=='shop');
  const menu=[...s.pies.filter(p=>p.src==='shop').map(p=>({n:`${p.label}, ${sizeText(p.size)}`,p:p.price})),...(s.slice?.src==='shop'?[{n:'Plain slice',p:s.slice.price}]:[])];
  const body=`<p class="crumbs">${A('/directory','Brooklyn pizza')} › ${hoodLink}</p><h1>${esc(s.name)}</h1><p class="muted">${esc(s.address)}, ${esc(s.hood)}, Brooklyn · ${s.styles.map(esc).join(', ')}</p>
${b?`<div class="hero t${tier(b.c)}">${pic(b.size,5.6)}<div><strong>${usd(b.price)}</strong><b>${ct(b.c)} per sq in</b><span>${esc(b.label)}, ${sizeText(b.size)}</span><span>Feeds about ${Math.max(1,Math.round(b.sq/110))}</span></div></div>`:''}
<p class="lead">${esc(facts)}</p>${unsure?'<p class="muted">This price comes from a delivery app or outside listing, not the shop\'s own menu. Check before you go.</p>':''}
<div class="acts"><a class="btn" href="/#${slug(s.name)}">See it on the map</a>${(s.order||[]).slice(0,1).map(([n,o])=>`<a class="btn alt" rel="noopener" target="_blank" href="${esc(o)}">${n.startsWith('Shop')?'Order from the shop':'Order on '+esc(n)}</a>`).join('')}${s.phone?`<a class="btn alt" href="tel:+1${s.phone.replace(/\D/g,'')}">Call ${esc(s.phone)}</a>`:''}</div>
${unpriced(s)?reportForm(s).replace(/h3>/g,'h2>')+'<script src="/report.js" defer></script>':''}
${pies.length||s.slice?`<h2>Prices</h2><div class="tablewrap"><table><tr><th>What</th><th class="num">Price</th><th class="num">Per sq in</th><th>Source</th></tr>${pies.map(p=>`<tr><td>${esc(p.label)}, ${sizeText(p.size)}</td><td class="num"><b>${usd(p.price)}</b></td><td class="num">${ct(p.c)}</td><td>${src(p.src)}</td></tr>`).join('')}${s.slice?`<tr><td>Plain slice</td><td class="num"><b>${usd(s.slice.price)}</b></td><td class="num">–</td><td>${src(s.slice.src)}</td></tr>`:''}</table></div>`:''}
${s.priceText&&(b||s.slice)?`<p>Also seen: ${esc(s.priceText)}.</p>`:''}<p class="muted">${useful(s)?`Checked ${CHECKED}.`:''}${s.note?' '+esc(s.note):''}${s.url&&!s.url.includes('bkheightsdispatch')?` <a rel="noopener" target="_blank" href="${esc(s.url)}">Price source</a>`:''}</p>
<h2>Where</h2><p>${esc(s.address)}, Brooklyn, NY<br><a rel="noopener" target="_blank" href="https://www.google.com/maps/dir/?api=1&amp;destination=${q}">Directions</a> · <a rel="noopener" target="_blank" href="https://www.google.com/maps/search/?api=1&amp;query=${q}">Google reviews</a></p>
${near.length?`<h2>More pizza in ${esc(s.hood)}</h2><ul class="links">${near.map(x=>{const y=best(x);return`<li>${A(url(x),x.name)}<span>${y?`<b>${usd(y.price)}</b> · ${ct(y.c)}`:x.slice?`<b>${usd(x.slice.price)}</b> slice`:''}</span></li>`}).join('')}</ul>`:''}`;
  write(`shops/${slug(s.name)}.html`,page({title,desc:facts.length>155?facts.slice(0,facts.lastIndexOf(' ',152))+'…':facts,u,body,noindex:!useful(s),
   extra:ld({'@type':'Restaurant','@id':SITE+u,name:s.name,servesCuisine:'Pizza',address:{'@type':'PostalAddress',streetAddress:s.address,addressLocality:'Brooklyn',addressRegion:'NY',addressCountry:'US'},geo:{'@type':'GeoCoordinates',latitude:s.lat,longitude:s.lng},...(s.phone?{telephone:'+1-'+s.phone.replace(/\D/g,'').replace(/(\d{3})(\d{3})(\d{4})/,'$1-$2-$3')}:{}),
    ...(menu.length?{hasMenu:{'@type':'Menu',hasMenuItem:menu.map(m=>({'@type':'MenuItem',name:m.n,offers:{'@type':'Offer',price:m.p.toFixed(2),priceCurrency:'USD'}}))}}:{})})
    +crumbs([['Brooklyn pizza','/directory'],...(by[s.hood].length>1?[[s.hood,hoodUrl(s.hood)]]:[]),[s.name,u]])}));
  if(useful(s))urls.push([u,ISO])}

 const pieTable=(list,here)=>`<div class="tablewrap"><table><tr><th>#</th><th>Shop</th><th class="num">Price</th><th class="num">Per sq in</th></tr>${list.map((r,i)=>`<tr><td>${i+1}</td><td>${A(url(r.s),r.s.name)}<br><span class="muted">${here?'':esc(r.s.hood)+' · '}${esc(r.b.label)}, ${sizeText(r.b.size)}</span></td><td class="num"><b>${usd(r.b.price)}</b>${r.b.src!=='shop'?'*':''}</td><td class="num">${ct(r.b.c)}</td></tr>`).join('')}</table></div>${list.some(r=>r.b.src!=='shop')?'<p class="muted">* From a delivery app or outside listing, not the shop\'s own menu.</p>':''}`;
 const sliceTable=list=>`<div class="tablewrap"><table><tr><th>Shop</th><th class="num">Plain slice</th></tr>${list.map(s=>`<tr><td>${A(url(s),s.name)} <span class="muted">${esc(s.hood)}</span></td><td class="num"><b>${usd(s.slice.price)}</b>${s.slice.src!=='shop'?'*':''}</td></tr>`).join('')}</table></div>${list.some(s=>s.slice.src!=='shop')?'<p class="muted">* From an outside listing or customer reviews, not the shop\'s own menu.</p>':''}`;

 // one page per neighborhood with two or more shops
 for(const h of hoods){
  const r=ranked.filter(x=>x.s.hood===h),sl=slices.filter(s=>s.hood===h),u=hoodUrl(h),rest=by[h].filter(s=>!best(s)&&!s.slice);
  const lead=r.length?`The best-value pie we've found in ${h} is at ${r[0].s.name}: ${pieName(r[0].b)}, or ${ct(r[0].b.c)} per square inch.${sl.length?` The cheapest plain slice is ${usd(sl[0].slice.price)} at ${sl[0].name}.`:''}`
   :sl.length?`The cheapest plain slice we've found in ${h} is ${usd(sl[0].slice.price)} at ${sl[0].name}. We don't have a price and size for a whole pie here yet.`:`We list ${by[h].length} pizza shops in ${h}, but don't have comparable prices yet.`;
  const ok=r.length||sl.length;
  write(`neighborhoods/${slug(h)}.html`,page({title:`Best-Value Pizza in ${h}, Brooklyn`,desc:lead,u,noindex:!ok,extra:(r.length?itemList(`Best-value pizza in ${h}`,r):'')+crumbs([['Brooklyn pizza','/directory'],[h,u]]),
   body:`<p class="crumbs">${A('/directory','Brooklyn pizza')}</p><h1>Best-value pizza in ${esc(h)}</h1><p class="lead">${esc(lead)}</p>
${r.length?`<h2>Whole pies, by price per square inch</h2>${pieTable(r,1)}`:''}${sl.length?`<h2>Slices, cheapest first</h2>${sliceTable(sl)}`:''}${rest.length?`<h2>Also in ${esc(h)}</h2><ul class="links">${rest.map(s=>`<li>${A(url(s),s.name)}<span class="muted">${esc(s.address)}</span></li>`).join('')}</ul>`:''}<p class="muted">Prices checked ${CHECKED}. Lower cents per square inch means more pizza for your money. ${A('/best-value-pizza-brooklyn','See all of Brooklyn')}.</p>`}));
  if(ok)urls.push([u,ISO])}

 // the answer page
 const big=ranked.flatMap(r=>r.s.pies).filter(p=>!Array.isArray(p.size)).map(p=>({...p,c:cents(p.price,area(p.size))}));
 const avg=l=>l.reduce((t,p)=>t+p.c,0)/l.length,large=big.filter(p=>p.size>=18),small=big.filter(p=>p.size<=14);
 const cheapSlice=slices.filter(s=>s.slice.price===slices[0].slice.price),cheapPie=[...ranked].sort((a,b)=>a.b.price-b.b.price)[0];
 const bt='Best-Value Pizza in Brooklyn, by Price per Square Inch',bu='/best-value-pizza-brooklyn';
 write('best-value-pizza-brooklyn.html',page({title:bt,desc:`${ranked.length} Brooklyn pizza shops ranked by price per square inch. #1: ${top.s.name}, ${ct(top.b.c)}. Plus the cheapest slices. Checked ${CHECKED}.`,u:bu,type:'article',
  extra:itemList('Best-value pizza in Brooklyn, by price per square inch',ranked)+crumbs([['Brooklyn pizza','/directory'],['Best value',bu]]),
  body:`<h1>What's the best-value pizza in Brooklyn?</h1><div class="lead">${answer}</div><p>We compared ${ranked.length} shops that give both a price and a size. The typical one charges ${ct(mid)} per square inch. Prices checked ${CHECKED}.</p>
<h2>The ranking</h2>${pieTable(ranked)}
<h2>Where's the cheapest slice in Brooklyn?</h2><p>Of the ${slices.length} shops where we have a slice price, the lowest is <b>${usd(slices[0].slice.price)}</b>, at ${cheapSlice.map(s=>`${A(url(s),s.name)} (${esc(s.hood)})`).join(' and ')}. Slice sizes vary, and we don't have them all, so this is price only.</p>${sliceTable(slices)}
${large.length>2&&small.length>2?`<h2>Is a bigger pizza a better deal?</h2><p>Usually. In our data, round pies 18 inches and up average <b>${ct(avg(large))}</b> per square inch. Pies 14 inches and under average <b>${ct(avg(small))}</b>. That's only a handful of shops, and style makes a difference too.</p>`:''}
<h2>How we rank</h2><p>We divide the price by the area of the pie. For a round pie that's π × (diameter ÷ 2)². Only pies with both a price and a stated size are ranked, and each shop is ranked by its best-value pie. We don't count thickness, toppings or taste, and prices leave out tax, tip and fees.</p><p>This covers the shops we've checked so far, not every pizzeria in Brooklyn. ${A('/directory','See all '+SHOPS.length+' shops')}, or ${A('/calculator','check your own pie')}.</p>`}));

 write('privacy.html',page({title:'Privacy | '+NAME,desc:'What this site collects and who else is involved.',u:'/privacy',noindex:true,body:`<h1>Privacy</h1><p>We don't ask for your name or email, and we don't run ads.</p>
<h2>Analytics</h2><p>We use Google Analytics to see which pages and shops people look at. It sets cookies and collects things like pages viewed, device type and approximate location. We've turned its ad features off. <a href="https://policies.google.com/technologies/partner-sites">How Google uses this data</a>. You can block it with your browser settings or <a href="https://tools.google.com/dlpage/gaoptout">Google's opt-out add-on</a>.</p>
<h2>Maps and ratings</h2><p>The map and ratings come from Google Maps. Using them means Google's <a href="https://maps.google.com/help/terms_maps.html">Maps terms</a> and <a href="https://policies.google.com/privacy">privacy policy</a> apply.</p>
<h2>Your location</h2><p>If you sort by "Near me," your browser asks first. We work out distances on your device and don't store or send your location.</p>
<h2>Price reports</h2><p>"Wrong price?" saves only the shop, the item, the price and size you typed, and the time. We briefly use your internet address to stop spam, and don't save it with the report.</p>
${TIP?`<h2>Tips</h2><p>The tip button opens ${esc(new URL(TIP).hostname.replace(/^www\./,''))}, which handles the payment. We never see your card details, but we may see the name, email or message you leave there.</p>`:''}
<h2>Hosting and fonts</h2><p>Vercel hosts the site. Adobe and Google supply the fonts. Like any web service, they see your internet address when a page loads.</p><p class="muted">Updated January 1, 2027.</p>`}));
 write('404.html',page({title:'Page not found | '+NAME,desc:'That page is not here.',u:'/404',noindex:true,body:`<h1>No slice here</h1><p class="lead">That page doesn't exist.</p><div class="acts"><a class="btn" href="/">Go to the map</a><a class="btn alt" href="/directory">See all shops</a></div>`}));

 // fill in the hand-built pages
 const fill=(f,o)=>{let t=fs.readFileSync(path.join(out,f),'utf8');for(const[k,v]of Object.entries(o)){const m=`<!--${k}-->`;if(!t.includes(m))throw Error(`${f} is missing ${m}`);t=t.replace(m,()=>v)}fs.writeFileSync(path.join(out,f),t)};
 const meta=(f,u)=>{const t=fs.readFileSync(path.join(out,f),'utf8'),un=x=>x.replace(/&amp;/g,'&');return share(un(t.match(/<title>(.*?)<\/title>/)[1]),un(t.match(/name="description" content="(.*?)"/)[1]),u)};
 const row=(r,i)=>`<li><a class="row" href="${url(r.s)}" data-id="${slug(r.s.name)}"><span class="strip t${tier(r.b.c)}" aria-hidden="true"></span><span class="txt"><b>${i+1}. ${esc(r.s.name)}</b><span class="muted">${esc(r.s.hood)}</span><span>${esc(r.b.label)}, ${sizeText(r.b.size)}</span></span><span class="cost"><strong>${usd(r.b.price)}</strong><span class="unit">${ct(r.b.c)} per sq in</span></span></a></li>`;
 fill('index.html',{SHARE:meta('index.html','/')+ld({'@type':'WebSite',name:NAME,url:SITE+'/',description:'Brooklyn pizza shops ranked by price per square inch.'})+itemList('Best-value pizza in Brooklyn, by price per square inch',ranked),
  LIST:ranked.map(row).join(''),ABOUT:`<h1>What's the best-value pizza in Brooklyn?</h1>${answer}${tipHtml('list')}${more}<p class="muted">Prices checked ${CHECKED}.</p>`});
 fill('calculator.html',{SHARE:meta('calculator.html','/calculator'),FOOT:foot,CHECKED});
 const sorted=[...SHOPS].sort((a,b)=>a.hood.localeCompare(b.hood)||a.name.localeCompare(b.name));
 fill('directory.html',{SHARE:meta('directory.html','/directory'),DIR:dirHtml(sorted),COUNT:`${SHOPS.length} shops`,FOOT:foot});
 write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u,d])=>`<url><loc>${SITE}${u}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>\n`);
 write('robots.txt',`# Search engines and AI tools are welcome.\nUser-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
 return{pages:SHOPS.length+hoods.length+3,inSitemap:urls.length}};
