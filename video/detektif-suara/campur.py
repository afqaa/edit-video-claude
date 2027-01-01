# python3 campur.py keluar.wav : susun suara/*.wav, tulis jadual.js (masa dan gerak mulut), campur dengan muzik
import numpy as np, wave, sys, json, os
H=os.path.dirname(os.path.abspath(__file__));sr=44100
def rd(n):
    w=wave.open(f'{H}/suara/{n}.wav');assert w.getframerate()==sr and w.getnchannels()==1
    return np.frombuffer(w.readframes(10**9),'<i2')/32768
names='siapa bukan mulut misai mak sudu nampak kau mengigau rupanya beli2 cepat'.split()
A={n:rd(n) for n in names};L={n:len(a)/sr for n,a in A.items()}
P={};B=[0.];t=0
def scene(items,tail):   # items: (nama, jarak selepas baris sebelumnya)
    global t
    for n,gap in items:t+=gap;P[n]=t;t+=L[n]
    t+=tail;B.append(round(t*30)/30);t=B[-1]
scene([('siapa',.15)],.3);scene([('bukan',.5),('mulut',.2),('misai',.35)],.5)
scene([('mak',.45),('sudu',.75)],.35);scene([('nampak',.45),('kau',.3)],.45)
scene([('mengigau',1.75),('rupanya',.55)],.55);scene([('beli2',.35),('cepat',.3)],1.3)
D=B.pop()
def env(a):
    h=sr//30;e=np.array([np.sqrt(np.mean(a[i:i+h]**2)) for i in range(0,len(a),h)]);return [round(float(x),2) for x in np.clip(e/np.percentile(e,92),0,1)]
open(f'{H}/jadual.js','w').write('const J='+json.dumps({'tamat':D,'babak':B,'suara':{n:{'t':round(P[n],3),'d':round(L[n],3),'e':env(A[n])} for n in names}})+'\n')
N=int(sr*D);m=np.zeros(N+sr*3);fx=m.copy();v=m.copy();rng=np.random.default_rng(8)
def add(o,t,x,g):
    i=int(t*sr);n=min(len(x),len(o)-i);o[i:i+n]+=x[:n]*g
T=lambda d:np.arange(int(sr*d))/sr
def pizz(f,d=.35): t=T(d);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(9+5*k))/k for k in(1,2,3,4))*np.minimum(1,t*500)
def brass(f,d): t=T(d);return sum(np.sin(2*np.pi*f*k*t+.3*np.sin(33*t))/k for k in range(1,8))*np.minimum(1,t*40)*np.exp(-t*2.2)*.5
def noise(d,a,b):
    n=int(sr*d);F=np.fft.rfft(rng.normal(size=n));q=np.fft.rfftfreq(n,1/sr);F[(q<a)|(q>b)]=0;x=np.fft.irfft(F,n);return x/np.abs(x).max()
def sweep(a,b,d,k): t=T(d);return np.sin(2*np.pi*(a*t+(b-a)*t*t/(2*d)))*np.exp(-t*k)
hz=lambda n:440*2**((n-69)/12)
def dun(t):
    for n in(45,51,57):add(fx,t,brass(hz(n),1.),.13)
    add(fx,t,sweep(110,45,.5,6),.45)
end=lambda n:P[n]+L[n]
riff=[45,0,52,0,57,56,55,0,54,0,52,0,51,0,52,0];b=.2
for k in range(int(B[4]/b)):
    t=k*b
    if riff[k%16]:add(m,t,pizz(hz(riff[k%16])),.34)
    if k%4==2:add(m,t,noise(.04,2500,6000)*np.exp(-T(.04)*90),.3)
for t in B[1:5]:add(fx,t-.1,noise(.3,600,6000)*np.sin(np.pi*T(.3)/.3)**2,.3)
pop=sweep(350,1000,.12,28)
for n in('bukan','mak','nampak','beli2','cepat'):add(fx,P[n]-.06,pop,.3)
dun(P['mulut']-.12);dun(P['kau']-.1);dun(P['rupanya']-.05)
t0=end('misai');  # rimshot "ba dum tss"
for q,a in((0,200),(.14,150)):add(fx,t0+q,sweep(a,a*.7,.15,20),.5);add(fx,t0+q,noise(.1,800,5000)*np.exp(-T(.1)*40),.25)
add(fx,t0+.32,noise(.6,5000,15000)*np.exp(-T(.6)*6),.25)
add(fx,end('mak')+.05,sweep(120,520,.5,2),.35);add(fx,end('mak')+.55,sweep(1900,1700,.5,7),.15)
c=B[4];add(fx,c,noise(P['rupanya']-c,60,400),.05)
for s in(.2,.85):x=T(.5);add(fx,c+s,noise(.5,90,700)*np.sin(np.pi*x/.5)*(.5+.5*np.sign(np.sin(2*np.pi*32*x))),.28)
add(fx,c+1.05,sweep(300,700,.3,8),.2)
add(fx,B[5]+.0,sweep(160,50,.4,8),.5)
add(fx,P['cepat']+.45,sweep(200,600,.35,6),.3)
M=[0,4,7,12,7,4]
for k in range(int((D-B[5])/b)):
    t=B[5]+k*b;q=[60,65,67][(k//6)%3];add(m,t,pizz(hz(q+M[k%6])),.28)
    if k%2==0:add(m,t,pizz(hz(q-12)),.35)
    if k%4==0:add(m,t,sweep(130,45,.25,13),.6)
    if k%4==2:add(m,t,noise(.12,1000,6000)*np.exp(-T(.12)*30),.28)
g=np.ones(len(m))
for n in names:
    a=A[n];add(v,P[n],a*(.13/np.sqrt(np.mean(a**2))),1.35);i,j=int((P[n]-.06)*sr),int((end(n)+.08)*sr);g[i:j]=.38
w=int(.06*sr);g=np.convolve(g,np.ones(w)/w,'same')
o=(m*g*.5+fx*.6*(.5+.5*g)+v)[:N];q=int(sr*.3);o[-q:]*=np.linspace(1,0,q);o=np.tanh(o*1.25);o*=.88/np.abs(o).max()
if len(sys.argv)>1:
    f=wave.open(sys.argv[1],'wb');f.setnchannels(1);f.setsampwidth(2);f.setframerate(sr);f.writeframes((o*32767).astype('<i2').tobytes())
print('babak',B,'tamat',D,{n:(round(P[n],2),round(L[n],2)) for n in names})
