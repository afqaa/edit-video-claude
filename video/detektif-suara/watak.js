// Watak biskut, teks dan coklat meleleh (sama seperti video biskut-batik)
const CH='#3a180b',C2='#5c2a14',HI='#9a5631',RED='#d4231c',INK='#2a1007';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),io=x=>{x=cl(x);return x*x*(3-2*x)},out=x=>1-(1-cl(x))**3;
const back=x=>{x=cl(x);return 1+2.9*(x-1)**3+1.9*(x-1)**2};
const g=(x,y,s,r,c,o=1)=>o<=0?'':`<g opacity="${o}" transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${c}</g>`;
const ci=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,el=(x,y,a,b,f)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
const pa=(d,f,e='')=>`<path d="${d}" fill="${f}" ${e}/>`,ln=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// coklat meleleh dari atas
const DR=[[60,95],[190,35],[320,120],[455,45],[590,70],[715,140],[850,40],[970,105],[1060,50]];
function drip(y,t){let d=`M-40-60V${y}`,x=-40,h='';
 DR.forEach(([cx,l],i)=>{const w=44,L=l+14*Math.sin(t*1.7+i*2);d+=`C${x+(cx-w-x)*.5} ${y-22} ${cx-w} ${y-18} ${cx-w} ${y+14}V${y+L-w}A${w} ${w} 0 0 0 ${cx+w} ${y+L-w}V${y+14}`;x=cx+w;h+=ln(`M${cx-20} ${y+2}V${y+L-50}`,HI,11)});
 return pa(d+`C${x+10} ${y-18} 1120 ${y-22} 1120 ${y}V-60Z`,'#00000033','transform="translate(0 16)"')+pa(d+`C${x+10} ${y-18} 1120 ${y-22} 1120 ${y}V-60Z`,CH)+h}
// teks
const T=(l,y,z,c,t)=>{const k=back(t/.22);return t<=0?'':g(500,y,k,-3,`<text font-size="${z}" letter-spacing="3" fill="${RED}" stroke="${INK}" stroke-width="${z*.16}" stroke-linejoin="round" paint-order="stroke" transform="translate(0 9)">${l}</text><text font-size="${z}" letter-spacing="3" fill="${c}" stroke="${INK}" stroke-width="${z*.1}" stroke-linejoin="round" paint-order="stroke">${l}</text>`)};
// biskut. m: senyum|o|sengih|gembira ; kx,ky arah mata ; cov coklat atas kepala 0..1
function bis({m='senyum',kx=0,ky=0,cov=0,l=0,r=0,t=0,legs=1,blink=0,op=0}){let s='';
 if(legs)s+=ln('M-62 165V262h-34M62 165V262h34',INK,20);
 const arm=(d,a)=>ln(`M${d*172} 25Q${d*(250)} ${60-a*40} ${d*(255+a*10)} ${120-a*260}`,INK,20)+ci(d*(255+a*10),120-a*260,20,'#fff')+`<circle cx="${d*(255+a*10)}" cy="${120-a*260}" r="20" fill="none" stroke="${INK}" stroke-width="8"/>`;
 s+=arm(-1,l)+arm(1,r);
 for(let i=0;i<28;i++){const a=i*Math.PI/14;s+=ci(186*Math.cos(a),186*Math.sin(a),25,'#b36c26')}
 s+=ci(0,0,190,'#b36c26')+ci(-3,-4,178,'#eab463')+`<circle cx="-3" cy="-4" r="152" fill="none" stroke="#d1923f" stroke-width="7"/>`;
 for(let i=0;i<20;i++){const a=i*Math.PI/10+.15;s+=ci(165*Math.cos(a)-3,165*Math.sin(a)-4,5,'#a8621f')}
 if(cov>0){const L=cov;s+=pa(`M-196 ${-40+40*L}C-206-150-110-216 0-216 110-216 206-150 196 ${-40+40*L}C194 ${20*L} 152 ${30*L} 150 ${-10-20*L}C146-82 96-84 92 ${-58+4*L}C90 ${-20+30*L} 52 ${-20+30*L} 48-60C40-104-20-104-26-72C-30 ${-40+30*L}-72 ${-40+26*L}-76-66C-90-104-130-80-132 ${-20+30*L}C-140 ${40*L}-190 ${40*L}-196 ${-40+40*L}Z`,CH)+ln('M-130-120Q-80-178-10-186',HI,13)}
 const e=(x)=>blink?ln(`M${x-28} -8q28-30 56 0`,INK,13):el(x,-8,36,44,'#fff')+`<ellipse cx="${x}" cy="-8" rx="36" ry="44" fill="none" stroke="${INK}" stroke-width="7"/>`+ci(x+kx*15,-8+ky*19,20,INK)+ci(x+kx*15-7,-16+ky*19,7,'#fff');
 s+=e(-58)+e(58)+el(-112,52,24,15,'#e8825a')+el(112,52,24,15,'#e8825a');
 s+={cakap:el(0,80,34,7+op*36,INK)+el(0,80+op*16,20*Math.min(1,op*2),op*16,RED),senyum:ln('M-36 62Q0 96 36 62',INK,12),o:el(0,84,24,30,INK)+el(0,98,14,13,RED),sengih:pa('M-56 54H56Q50 124 0 124T-56 54Z',INK)+pa('M-30 104Q0 84 30 104 18 122 0 122T-30 104Z',RED)}[m];
 return s}
const heart=(x,y,s,o)=>g(x,y,s,0,pa('M0 30C-60-10-34-52 0-24 34-52 60-10 0 30Z',RED),o);
