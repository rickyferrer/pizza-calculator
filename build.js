// Copies public/ to dist/, sharpens map pins with the free US Census geocoder (failures keep the approximate pin), then writes the pages in pages.js.
const fs=require('fs');global.window={};eval(fs.readFileSync('public/data.js','utf8'));
fs.rmSync('dist',{recursive:true,force:true});fs.cpSync('public','dist',{recursive:true});
console.log('data digest',require('crypto').createHash('sha256').update(JSON.stringify(window.SHOPS)).digest('hex').slice(0,12));
(async()=>{let hit=0;await Promise.all(window.SHOPS.map(async s=>{try{
 const u='https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?benchmark=Public_AR_Current&format=json&address='+encodeURIComponent(s.address+', Brooklyn, NY');
 const j=await(await fetch(u,{signal:AbortSignal.timeout(15000)})).json();const c=j.result.addressMatches[0]?.coordinates;
 if(c&&Math.abs(c.y-s.lat)<0.02&&Math.abs(c.x-s.lng)<0.02){s.lat=c.y;s.lng=c.x;s.exact=true;hit++}}catch(e){}}));
 fs.writeFileSync('dist/data.js',`window.CHECKED=${JSON.stringify(window.CHECKED)};\nwindow.SHOPS=${JSON.stringify(window.SHOPS)};\n`);
 console.log('geocoded',hit,'of',window.SHOPS.length);console.log(require('./pages.js')('dist',window.SHOPS,window.CHECKED))})();
