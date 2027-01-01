// The price report form, used in the map's shop panel and on shop pages we can't price yet.
function wireReport(f){const q=n=>f.querySelector(n),shop=f.dataset.shop;f.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f)),say=t=>q('#sent').textContent=t,b=q('button');
 if(!d.price&&!d.size.trim())return say('Add a price or a size.');b.disabled=true;say('Sending…');
 try{const r=await fetch('/api/report',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...d,shop})});if(!r.ok)throw 0;window.track&&track('price_report',{shop});f.innerHTML='<p role="status"><b>Thanks.</b> We\'ll check it.</p>'}catch(x){b.disabled=false;say("That didn't send. Please try again.")}}}
{const f=document.getElementById('report');if(f)wireReport(f)}
