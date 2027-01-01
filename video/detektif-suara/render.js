// node render.js keluar.mp4 | node render.js --still 1,4,7 folder
const {chromium}=require('playwright'),{spawn,execFileSync}=require('child_process'),path=require('path'),os=require('os');
(async()=>{// campur dulu: video.html membaca jadual.js yang dijana di sini
const wav=path.join(os.tmpdir(),'suara.wav');execFileSync('python3',[path.join(__dirname,'campur.py'),wav]);
const b=await chromium.launch(),open=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.error(e);process.exit(1)});
await p.goto('file://'+path.join(__dirname,'video.html'));await p.evaluate(()=>Promise.all([document.fonts.load('60px Bangers')]).then(()=>document.fonts.ready));return p};
const N=process.argv[2]=='--still'?1:Math.min(4,os.cpus().length),pages=await Promise.all(Array.from({length:N},open)),p=pages[0];
const shot=async(t,p=pages[0])=>{await p.evaluate(t=>render(t),t);return p.screenshot({type:'jpeg',quality:94})};
if(process.argv[2]=='--still'){for(const t of process.argv[3].split(','))require('fs').writeFileSync(path.join(process.argv[4],`s${t}.jpg`),await shot(+t));return b.close()}
const D=await p.evaluate(()=>DUR),f=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-i',wav,'-c:v','libx264','-crf','18','-preset','medium','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',process.argv[2]],{stdio:['pipe','inherit','inherit']});
const n=Math.round(D*30);for(let i=0;i<n;i+=N)for(const j of await Promise.all(pages.slice(0,n-i).map((q,k)=>shot((i+k)/30,q))))if(!f.stdin.write(j))await new Promise(r=>f.stdin.once('drain',r));
f.stdin.end();await new Promise(r=>f.on('close',r));await b.close()})();
