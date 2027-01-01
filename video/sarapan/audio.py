# Muzik dan bunyi asli, dijana dengan kod (tiada hak cipta orang lain)
import numpy as np, wave, sys
sr=44100;D=18.8;o=np.zeros(int(sr*(D+1)));rng=np.random.default_rng(4)
def add(t,x,v):
    i=int(t*sr);n=min(len(x),len(o)-i);o[i:i+n]+=x[:n]*v
T=lambda d:np.arange(int(sr*d))/sr
def pluck(f,d=.45): t=T(d);return (np.sin(2*np.pi*f*t)+.35*np.sin(8*np.pi*f*t)*np.exp(-t*25))*np.exp(-t*8)*np.minimum(1,t*400)
def kick(): t=T(.28);return np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*28))))*np.exp(-t*12)
def noise(d,a,b):
    n=int(sr*d);F=np.fft.rfft(rng.normal(size=n));q=np.fft.rfftfreq(n,1/sr);F[(q<a)|(q>b)]=0;x=np.fft.irfft(F,n);return x/np.abs(x).max()
def pop(): t=T(.12);return np.sin(2*np.pi*(350*t+2600*t*t))*np.exp(-t*30)
ch=[(261.63,[0,4,7,12]),(220,[0,3,7,12]),(174.61,[0,4,7,12]),(196,[0,4,7,10])]
b=.4
for k in range(int(D/b)):
    t=k*b;r,c=ch[(k//4)%4]
    if k%2==0:add(t,kick(),.75)
    else:add(t,noise(.14,900,6000)*np.exp(-T(.14)*28),.3)
    for h in (0,.2):add(t+h,noise(.05,7000,15000)*np.exp(-T(.05)*80),.1)
    if k%4 in(0,3):add(t,pluck(r/2,.5),.4)
    for j,h in enumerate((0,.2)):
        if (k*2+j)%8 not in(3,6):add(t+h,pluck(r*2*2**(c[(k*2+j*3)%4]/12)),.2)
for s in(2.8,6,9.2,12.4,15.6):
    w=noise(.4,500,5000)*np.sin(np.pi*T(.4)/.4)**2;add(s-.2,w,.35)
for s in(1.3,3.55,4,6.75,7.2,9.95,10.4,13.15,13.6,16.5):add(s,pop(),.45)
t=T(1.8);add(12.6,noise(1.8,400,2600)*np.sin(np.pi*t/1.8)**.5,.16)
o=o[:int(sr*D)];o[-int(sr*.4):]*=np.linspace(1,0,int(sr*.4))
o=np.tanh(o*1.1);o*=.85/np.abs(o).max()
w=wave.open(sys.argv[1],'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((o*32767).astype('<i2').tobytes())
