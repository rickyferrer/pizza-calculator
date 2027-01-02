// Native details navigation remains usable without JS. Escape/outside click close it.
(function(){
 const menu=document.getElementById('site-menu');if(!menu)return;
 const summary=menu.querySelector('summary');
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;summary.focus();}});
 document.addEventListener('pointerdown',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false;});
 window.matchMedia('(max-width:900px)').addEventListener('change',e=>{if(!e.matches)menu.open=false;});
})();
