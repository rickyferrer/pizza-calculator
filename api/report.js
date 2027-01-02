// Saves one "wrong price?" report to the private Blob store. No names, emails or addresses are kept.
const fs=require('fs'),path=require('path');
const {shopId}=require('../public/calc.js');
function shops(){const w={};new Function('window',fs.readFileSync(path.join(process.cwd(),'public/data.js'),'utf8'))(w);return w.SHOPS}
const recent=new Map();
const clean=(v,n)=>String(v??'').replace(/[\u0000-\u001f]+/g,' ').trim().slice(0,n);
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'post only'});
 if(!/^application\/json/.test(req.headers['content-type']||''))return res.status(415).json({error:'json only'});
 let b=req.body;try{if(typeof b==='string')b=JSON.parse(b)}catch(e){b=null}
 if(!b||typeof b!=='object')return res.status(400).json({error:'bad request'});
 if(b.website)return res.status(200).json({ok:true}); // bots fill the hidden field
 const s=shops().find(x=>shopId(x)===b.shop),item=clean(b.item,60),size=clean(b.size,30),price=b.price===''||b.price==null?null:Number(b.price);
 if(!s)return res.status(400).json({error:'unknown shop'});
 if(price!==null&&!(price>0&&price<=200))return res.status(400).json({error:'price out of range'});
 if(price===null&&!size)return res.status(400).json({error:'price or size needed'});
 const ip=String(req.headers['x-forwarded-for']||'').split(',')[0],now=Date.now(),hits=(recent.get(ip)||[]).filter(t=>now-t<36e5);
 if(hits.length>=10)return res.status(429).json({error:'slow down'});
 recent.set(ip,[...hits,now]);if(recent.size>5000)recent.clear();
 try{
  const {put}=await import('@vercel/blob');
  const at=new Date().toISOString();
  await put(`reports/${at.slice(0,10)}/${shopId(s)}.json`,JSON.stringify({shop:s.name,shopId:shopId(s),locationId:s.locationId,brandId:s.brandId,item,price,size,at}),{access:'private',addRandomSuffix:true,contentType:'application/json'});
  res.status(200).json({ok:true});
 }catch(e){console.error('report failed',e.message);res.status(502).json({error:'could not save'})}
};
