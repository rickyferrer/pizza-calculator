// Google Analytics, on the live site only. Ad features are off.
(()=>{if(location.hostname!=='bkpizzaindex.com')return;const ID='G-0W2E8WLLBB';
window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());
gtag('config',ID,{allow_google_signals:false,allow_ad_personalization_signals:false});window.track=(name,data)=>gtag('event',name,data);
document.addEventListener('click',e=>{const t=e.target.closest('[data-tip]');if(t)track('tip_click',{place:t.dataset.tip})});
const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.append(s)})();
