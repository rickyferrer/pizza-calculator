// Bind the same detail tools on the map and standalone shop pages.
function wireShopDetail(root){
 if(!root)return;
 const share=root.querySelector('[data-share]');
 if(share)share.onclick=async()=>{
  const status=root.querySelector('.share-status'),url=share.dataset.share;
  const say=t=>{status.hidden=false;status.textContent=t};
  if(navigator.share){try{await navigator.share({title:share.dataset.shareTitle,url});return}catch(e){if(e.name==='AbortError')return;}}
  try{await navigator.clipboard.writeText(url);say('Link copied.')}catch(e){say(url);}
 };
 const plan=root.querySelector('[data-shop-plan]');
 if(plan){
  const q=s=>plan.querySelector(s),people=q('[data-plan-people]'),pie=q('[data-plan-pie]'),appetite=q('[data-plan-appetite]');
  function update(){const p=pie.selectedOptions[0],n=Math.max(1,Math.min(50,Math.floor(Number(people.value)||1))),count=pizzaQuantity(Number(p.dataset.area),n,Number(appetite.value)),total=count*Number(p.dataset.price);
   q('[data-plan-count]').textContent=pizzaCountLabel(count);q('[data-plan-total]').textContent=usd(total);q('[data-plan-person]').textContent=usd(total/n)+' per person';q('[data-plan-source]').textContent='Estimated servings based on appetite and surface area; excludes taxes, fees and tip.';}
  people.oninput=pie.onchange=appetite.onchange=update;people.onchange=()=>{people.value=Math.max(1,Math.min(50,Math.floor(Number(people.value)||1)));update()};update();
 }
 const jump=root.querySelector('[data-compare-jump]');
 if(jump)jump.onclick=e=>{const target=root.querySelector('#nearby-comparisons');if(!target)return;e.preventDefault();target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});target.querySelector('h2,h3')?.setAttribute('tabindex','-1');target.querySelector('h2,h3')?.focus({preventScroll:true});};
}
if(document.querySelector('.shop-page'))wireShopDetail(document.querySelector('.shop-page'));
