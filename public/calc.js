const area=s=>Array.isArray(s)?s[0]*s[1]:Math.PI*(s/2)**2;
const per100=(price,sq)=>price/sq*100;
const cents=(price,sq)=>price/sq*100; // cents per square inch, the same number as dollars per 100
const sizeText=s=>Array.isArray(s)?`${s[0]}×${s[1]} in`:`${s} in`;
const slug=n=>n.toLowerCase().replace(/&/g,'and').replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
if(typeof module!=='undefined')module.exports={area,per100,cents,sizeText,slug};
