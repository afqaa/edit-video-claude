// node render.js klip-asal.mp4 keluar.mp4 | node render.js klip-asal.mp4 --still 1,4 folder
const {chromium}=require('playwright'),{spawn,execFileSync:X}=require('child_process'),path=require('path'),os=require('os'),fs=require('fs');
(async()=>{const [src,dst,ts,dir]=process.argv.slice(2),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'bb-'));
X('ffmpeg',['-loglevel','error','-i',src,'-vf','fps=24,scale=1080:1920:flags=lanczos,unsharp=5:5:0.5','-q:v','2',tmp+'/%04d.jpg']);
const b=await chromium.launch(),open=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.error(e);process.exit(1)});
await p.goto('file://'+path.join(__dirname,'video.html'));await p.evaluate(async d=>{window.FR=d;await document.fonts.load('60px Bangers');await document.fonts.ready},tmp);return p};
const shot=async(t,p)=>{await p.evaluate(t=>render(t),t);return p.screenshot({type:'jpeg',quality:94})};
if(dst=='--still'){const p=await open();for(const t of ts.split(','))fs.writeFileSync(path.join(dir,`b${t}.jpg`),await shot(+t,p))}
else{const N=Math.min(4,os.cpus().length),P=await Promise.all(Array.from({length:N},open)),n=Math.round(await P[0].evaluate(()=>DUR)*24);
X('ffmpeg',['-loglevel','error','-i',src,'-vn','-ac','1','-ar','44100','-c:a','pcm_s16le',tmp+'/v.wav']);X('python3',[path.join(__dirname,'audio.py'),tmp+'/v.wav',tmp+'/a.wav']);
const f=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','24','-c:v','mjpeg','-i','-','-i',tmp+'/a.wav','-c:v','libx264','-crf','18','-preset','medium','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',dst],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<n;i+=N)for(const j of await Promise.all(P.slice(0,n-i).map((q,k)=>shot((i+k)/24,q))))if(!f.stdin.write(j))await new Promise(r=>f.stdin.once('drain',r));
f.stdin.end();await new Promise(r=>f.on('close',r))}
await b.close();fs.rmSync(tmp,{recursive:true})})();
