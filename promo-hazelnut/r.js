const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const only=process.argv.slice(2).map(Number),N=480;fs.mkdirSync('f',{recursive:true});
const run=async(l,name)=>{const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+__dirname+'/index.html');
await p.evaluate(()=>Promise.all([...['L','K','P'].map(f=>document.fonts.load('40px '+f)),...[...document.images].map(i=>i.decode())]));
for(const i of l){await p.evaluate(t=>seek(t),i/30);await p.screenshot({path:name(i),type:'jpeg',quality:95})}};
if(only.length)await run(only.map(t=>Math.round(t*30)),i=>`f/test_${String(i).padStart(4,0)}.jpg`);
else await Promise.all([0,1,2,3].map(k=>run([...Array(N).keys()].filter(i=>i%4==k),i=>`f/${String(i).padStart(4,0)}.jpg`)));
await b.close()})()
