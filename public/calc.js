const area=s=>Array.isArray(s)?s[0]*s[1]:Math.PI*(s/2)**2;
const per100=(price,sq)=>price/sq*100;
const sizeText=s=>Array.isArray(s)?`${s[0]}×${s[1]} in`:`${s} in`;
if(typeof module!=='undefined')module.exports={area,per100};
