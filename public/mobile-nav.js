// Keep the mobile menu modal-like without changing its crawlable native links.
(function(){
 const menu=document.getElementById('site-menu');if(!menu)return;
 const header=menu.closest('.mobile-head'),summary=menu.querySelector('summary'),panel=menu.querySelector('.mobile-menu-panel');
 const mobile=window.matchMedia('(max-width:900px)');
 let locked=false,savedY=0,previouslyInert=[];
 function sync(){
  const open=menu.open&&mobile.matches;
  if(open&&!locked){
   savedY=window.scrollY;
   locked=true;
   document.body.style.setProperty('--menu-scroll-top',(-savedY)+'px');
   document.body.classList.add('menu-scroll-locked');
   previouslyInert=[...document.body.children].filter(el=>el!==header&&!['SCRIPT','STYLE','LINK'].includes(el.tagName)&&!el.inert);
   previouslyInert.forEach(el=>{el.inert=true;});
   panel.scrollTop=0;
   summary.setAttribute('aria-label','Close site navigation');
   summary.focus({preventScroll:true});
  }else if(!open&&locked){
   previouslyInert.forEach(el=>{el.inert=false;});previouslyInert=[];
   document.body.classList.remove('menu-scroll-locked');
   document.body.style.removeProperty('--menu-scroll-top');
   locked=false;
   summary.setAttribute('aria-label','Open site navigation');
   if(!document.body.classList.contains('app'))window.scrollTo(0,savedY);
  }
 }
 function close(focus=false){menu.open=false;sync();if(focus&&mobile.matches)summary.focus({preventScroll:true});}
 menu.addEventListener('toggle',sync);
 document.addEventListener('keydown',e=>{
  if(!menu.open||!mobile.matches)return;
  if(e.key==='Escape'){e.preventDefault();close(true);return;}
  if(e.key==='Tab'){
   const links=[...header.querySelectorAll('a[href],summary,button:not([disabled])')].filter(el=>el.getClientRects().length);
   if(!links.length)return;
   const first=links[0],last=links[links.length-1];
   if(e.shiftKey&&(document.activeElement===first||!header.contains(document.activeElement))){e.preventDefault();last.focus();}
   else if(!e.shiftKey&&(document.activeElement===last||!header.contains(document.activeElement))){e.preventDefault();first.focus();}
  }
 });
 header.addEventListener('click',e=>{if(menu.open&&e.target.closest('a[href]')&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey)close();});
 mobile.addEventListener('change',e=>{if(!e.matches)close();else sync();});
 window.addEventListener('pageshow',()=>{if(menu.open)close();});
 sync();
})();
