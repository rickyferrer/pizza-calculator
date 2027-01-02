// Google owns and renders the rating and review count, including required attribution.
const directoryRatingBoxes=new Map(),directoryRatingWaits=new Map();
let directoryMaps=null,directoryRatingErrors=0,directoryRatingObserver=null;
function loadDirectoryPlaces(){
 if(directoryMaps)return directoryMaps;
 directoryMaps=new Promise((resolve,reject)=>{
  if(window.google?.maps?.importLibrary){google.maps.importLibrary('places').then(resolve,reject);return;}
  const timer=setTimeout(()=>reject(new Error('Maps unavailable')),12000);
  window.directoryMapsReady=()=>{clearTimeout(timer);google.maps.importLibrary('places').then(resolve,reject);};
  window.gm_authFailure=()=>{clearTimeout(timer);reject(new Error('Maps authentication failed'));};
  const script=document.createElement('script');script.async=true;
  script.src='https://maps.googleapis.com/maps/api/js?v=weekly&loading=async&callback=directoryMapsReady'+(MAPS_KEY?'&key='+MAPS_KEY:'');
  script.onerror=()=>{clearTimeout(timer);reject(new Error('Maps unavailable'));};document.head.append(script);
 });
 return directoryMaps;
}
async function showDirectoryRating(slot){
 const shop=SHOPS.find(s=>s.id===slot.dataset.ratingShop);
 if(!shop?.placeId||directoryRatingErrors>=3||!slot.isConnected)return;
 try{await loadDirectoryPlaces()}catch(e){directoryRatingErrors=3;return;}
 if(!slot.isConnected||directoryRatingErrors>=3)return;
 let box=directoryRatingBoxes.get(shop.id);
 if(!box){
  box=document.createElement('gmp-place-details-compact');box.setAttribute('orientation','horizontal');
  box.innerHTML='<gmp-place-details-place-request place="'+esc(shop.placeId)+'"></gmp-place-details-place-request><gmp-place-content-config><gmp-place-rating></gmp-place-rating><gmp-place-attribution light-scheme-color="black"></gmp-place-attribution></gmp-place-content-config>';
  box.addEventListener('gmp-load',()=>{directoryRatingErrors=0;box.dataset.loaded='true';box.parentElement?.closest('.directory-entry')?.classList.add('rating-loaded')});
  box.addEventListener('gmp-error',()=>{const parent=box.parentElement?.closest('.directory-entry');box.remove();parent?.classList.remove('rating-loaded');directoryRatingBoxes.delete(shop.id);directoryRatingErrors++});
  directoryRatingBoxes.set(shop.id,box);
 }
 if(box.parentElement!==slot){slot.append(box);if(box.dataset.loaded==='true')slot.closest('.directory-entry')?.classList.add('rating-loaded');}
}
function watchDirectoryRatings(root){
 if(directoryRatingObserver)directoryRatingObserver.disconnect();
 directoryRatingWaits.forEach(clearTimeout);directoryRatingWaits.clear();
 if(!('IntersectionObserver' in window))return;
 directoryRatingObserver=new IntersectionObserver(entries=>{
  entries.forEach(e=>{
   const slot=e.target.querySelector('[data-rating-ready]')||e.target;clearTimeout(directoryRatingWaits.get(slot));directoryRatingWaits.delete(slot);
   if(e.isIntersecting)directoryRatingWaits.set(slot,setTimeout(()=>{directoryRatingWaits.delete(slot);showDirectoryRating(slot)},500));
  });
 },{threshold:.5});
 root.querySelectorAll('[data-rating-ready]').forEach(slot=>{if(directoryRatingBoxes.get(slot.dataset.ratingShop)?.dataset.loaded==='true')showDirectoryRating(slot);else directoryRatingObserver.observe(slot.closest('.directory-entry')||slot);});
}
