const http=require('http');
let cache=null,cacheTime=0;
async function getStocks(){
if(cache&&Date.now()-cacheTime<3600000)return cache;
for(let d=0;d<8;d++){
let date=new Date(Date.now()-d*86400000);
let ymd=date.toISOString().slice(0,10).replace(/-/g,'');
let url='https://www.bseindia.com/download/BhavCopy/Equity/BhavCopy_BSE_CM_0_0_0_'+ymd+'_F_0000.CSV';
try{
let res=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0','Referer':'https://www.bseindia.com/'}});
if(!res.ok)continue;
let text=await res.text();
let lines=text.trim().split('\n');
let heads=lines[0].split(',').map(h=>h.trim());
let iCode=heads.indexOf('FinInstrmId'),iName=heads.indexOf('TckrSymb');
let iClose=heads.indexOf('ClsPric'),iVol=heads.indexOf('TtlTradgVol');
let stocks=[];
for(let i=1;i<lines.length;i++){let c=lines[i].split(',');
if(c[iCode])stocks.push({code:c[iCode].trim(),name:(c[iName]||'').trim(),cmp:parseFloat(c[iClose]),vol:parseFloat(c[iVol]),sector:'Others',industry:'Others'});}
if(stocks.length>100){cache={date:ymd,stocks:stocks,fpiBySector:{}};cacheTime=Date.now();return cache;}
}catch(e){}
}
throw new Error('BSE data milala nahi');
}
http.createServer(async(req,res)=>{
res.setHeader('Access-Control-Allow-Origin','*');
res.setHeader('Content-Type','application/json');
try{
if(req.url=='/api/stocks'){res.end(JSON.stringify(await getStocks()));}
else{res.end(JSON.stringify({ok:true,message:'BSE FPI Server chalu aahe'}));}
}catch(e){res.statusCode=500;res.end(JSON.stringify({error:e.message}));}
}).listen(process.env.PORT||3000);
