// Live Google rating, hours and phone for one shop. Google does not allow storing these,
// so nothing is cached or saved. Needs GOOGLE_PLACES_API_KEY in the Vercel project settings.
const fs=require('fs'),path=require('path');
const {slug}=require('../public/calc.js');
function shops(){const w={};new Function('window',fs.readFileSync(path.join(process.cwd(),'public/data.js'),'utf8'))(w);return w.SHOPS}
const G='https://places.googleapis.com/v1/';
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 const key=process.env.GOOGLE_PLACES_API_KEY;
 if(!key)return res.status(503).json({error:'not configured'});
 const id=new URL(req.url,'http://x').searchParams.get('shop')||'';
 const s=shops().find(x=>slug(x.name)===id);
 if(!s)return res.status(404).json({error:'unknown shop'});
 try{
  const go=async(url,mask,body)=>{const r=await fetch(G+url,{method:body?'POST':'GET',headers:{'X-Goog-Api-Key':key,'X-Goog-FieldMask':mask,'Content-Type':'application/json'},body:body&&JSON.stringify(body),signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error('google '+r.status);return r.json()};
  let pid=s.placeId;
  if(!pid){const f=await go('places:searchText','places.id',{textQuery:`${s.name} pizza, ${s.address}, Brooklyn, NY`,pageSize:1});pid=f.places?.[0]?.id}
  if(!pid)return res.status(404).json({error:'not on Google'});
  const p=await go('places/'+encodeURIComponent(pid),'formattedAddress,rating,userRatingCount,nationalPhoneNumber,googleMapsUri,businessStatus,currentOpeningHours.openNow,currentOpeningHours.weekdayDescriptions');
  const num=s.address.match(/^\d+/)?.[0];
  if(num&&!new RegExp('\\b'+num+'\\b').test(p.formattedAddress||''))return res.status(404).json({error:'address mismatch'});
  res.status(200).json({rating:p.rating,count:p.userRatingCount,phone:p.nationalPhoneNumber,url:p.googleMapsUri,status:p.businessStatus,open:p.currentOpeningHours?.openNow,hours:p.currentOpeningHours?.weekdayDescriptions});
 }catch(e){console.error(e.message);res.status(502).json({error:'lookup failed'})}
};
