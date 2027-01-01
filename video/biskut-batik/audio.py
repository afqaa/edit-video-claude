# python3 audio.py suara-asal.wav keluar.wav : muzik dan kesan bunyi dijana kod, dicampur dengan suara asal
import numpy as np, wave, sys
sr=44100;A=1.75;C=6.25;D=17.0;N=int(sr*D);rng=np.random.default_rng(2)
m=np.zeros(N+sr);fx=np.zeros(N+sr)
def add(o,t,x,v):
    i=int(t*sr);n=min(len(x),len(o)-i);o[i:i+n]+=x[:n]*v
T=lambda d:np.arange(int(sr*d))/sr
def pluck(f,d=.4): t=T(d);return (np.sin(2*np.pi*f*t)+.3*np.sin(6*np.pi*f*t)*np.exp(-t*20))*np.exp(-t*9)*np.minimum(1,t*400)
def kick(): t=T(.25);return np.sin(2*np.pi*(50*t+8*(1-np.exp(-t*28))))*np.exp(-t*13)
def noise(d,a,b):
    n=int(sr*d);F=np.fft.rfft(rng.normal(size=n));q=np.fft.rfftfreq(n,1/sr);F[(q<a)|(q>b)]=0;x=np.fft.irfft(F,n);return x/np.abs(x).max()
def sweep(a,b,d,k): t=T(d);return np.sin(2*np.pi*(a*t+(b-a)*t*t/(2*d)))*np.exp(-t*k)
b=.25*1.0  # 120 bpm, not kelapan
ch=[(261.63,[0,4,7,12]),(349.23,[0,4,7,12]),(220,[0,3,7,12]),(196,[0,4,7,10])]
for k in range(int(D/b)):
    t=k*b;r,c=ch[(k//8)%4]
    if A+1.5<t<A+1.75:continue        # senyap sekejap sebelum coklat jatuh
    if k%4==0:add(m,t,kick(),.8)
    if k%4==2:add(m,t,noise(.13,1000,6000)*np.exp(-T(.13)*30),.3)
    add(m,t,noise(.04,7000,15000)*np.exp(-T(.04)*90),.09)
    if k%8 in(0,3,6):add(m,t,pluck(r/2,.5),.4)
    if k%8 not in(2,5):add(m,t,pluck(r*2*2**(c[(k*3)%4]/12)),.2)
pop=sweep(350,1000,.12,28);drop=sweep(1500,500,.16,20);boing=sweep(180,620,.35,7)
for t in(.35,.95,1.15,1.35):add(fx,A+t+.3,drop,.4)
for t in(.12,.5):add(fx,A+t,pop,.35)
add(fx,A+.45,boing,.25);add(fx,A-.15,noise(.35,500,5000)*np.sin(np.pi*T(.35)/.35)**2,.35)
add(fx,A+1.75,sweep(160,45,.6,5),.9);add(fx,A+1.75,noise(1.9,200,1500)*np.exp(-T(1.9)*1.1),.35)
add(fx,A+2.3,pop,.5);add(fx,A+1.8,sweep(900,300,.6,4),.15)
add(fx,A+3.4,noise(1.1,150,1800)*np.sin(np.pi*T(1.1)/1.1)**2,.55)
for t in(0,.35,.8):add(fx,C+8+t,pop,.4)
w=wave.open(sys.argv[1]);v=np.frombuffer(w.readframes(10**9),'<i2')/32768;assert w.getframerate()==sr and w.getnchannels()==1
g=np.ones(N+sr);i,j=int(C*sr),int((C+7.9)*sr);r=int(.15*sr);g[i:j]=.22;g[i-r:i]=np.linspace(1,.22,r);g[j:j+r]=np.linspace(.22,1,r)
o=.55*m*g+.7*fx;add(o,C,v[:int(8*sr)],.95)
o=o[:N];q=int(sr*.35);o[-q:]*=np.linspace(1,0,q)
a=np.abs(o);o=np.where(a>.7,np.sign(o)*(.7+.25*np.tanh((a-.7)/.25)),o)
f=wave.open(sys.argv[2],'wb');f.setnchannels(1);f.setsampwidth(2);f.setframerate(sr);f.writeframes((o*32767).astype('<i2').tobytes())
