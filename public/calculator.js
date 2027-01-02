const $=id=>document.getElementById(id);
for(const [id,all,vals] of [['style','All styles',SHOPS.flatMap(s=>s.styles)],['hood','All of Brooklyn',SHOPS.map(s=>s.hood)]])
 $(id).innerHTML=`<option value="">${all}</option>`+[...new Set(vals)].sort().map(v=>`<option>${esc(v)}</option>`).join('');
$('checked').textContent=CHECKED;
const shops=()=>SHOPS.filter(s=>(!$('style').value||s.styles.includes($('style').value))&&(!$('hood').value||s.hood===$('hood').value));
const pies=s=>s.pies.filter(p=>!$('style').value||p.style===$('style').value).map(p=>({...p,sq:area(p.size)}));
function plan(){
 const people=Math.max(1,Math.min(50,Math.floor(Number($('people').value)||1))),appetite=Number($('appetite').value);
 const o=shops().flatMap(s=>pies(s).map(p=>{const q=pizzaQuantity(p.sq,people,appetite);return{s,p,q,total:q*p.price}})).sort((a,b)=>a.total-b.total);
 const seen=new Set(),top=o.filter(x=>!seen.has(x.s.locationId)&&seen.add(x.s.locationId)).slice(0,3);
 $('plan').innerHTML=top.length?'<ol>'+top.map(x=>`<li><b><a href="/shops/${shopId(x.s)}">${esc(x.s.name)}</a></b> (${esc(x.s.hood)} · ${esc(x.s.address)}): ${x.q} × ${esc(x.p.label)} (${sizeText(x.p.size)}), <b>$${x.total.toFixed(2)}</b></li>`).join('')+'</ol>':'<p>No measured pies match these filters yet.</p>'}
function own(){
 const k=$('shape').value,a=+$('a').value,b=+$('b').value,p=+$('price').value;
 $('bw').hidden=k==='round';$('la').textContent={round:'Diameter (in)',rect:'Length (in)',slice:'Tip to crust (in)'}[k];$('lb').textContent=k==='slice'?'Crust width (in)':'Width (in)';
 const sq=k==='round'?area(a):k==='rect'?a*b:a*b/2;
 if(!(sq>0&&p>0)){$('yours').textContent='Enter a size and a price.';return}
 const v=per100(p,sq),all=SHOPS.flatMap(s=>s.pies.map(x=>per100(x.price,area(x.size))));
 $('yours').textContent=`${sq.toFixed(0)} sq in, ${v.toFixed(1)}¢ per sq in. Better value than ${all.filter(x=>x>v).length} of ${all.length} measured pies.`}
$('style').onchange=$('hood').onchange=$('people').oninput=$('appetite').onchange=plan;['shape','a','b','price'].forEach(i=>$(i).oninput=own);plan();own();
