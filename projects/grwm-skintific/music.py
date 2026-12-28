"""Muzik latar 'mewah' 34s, 120 BPM, dijana sepenuhnya (tiada sampel). Guna: python music.py keluar.wav"""
import sys, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=48000; N=SR*34; rng=np.random.default_rng(7)
f=lambda m:440*2**((m-69)/12)
lp=lambda x,c,o=2:sosfilt(butter(o,c,fs=SR,output='sos'),x)
hp=lambda x,c,o=2:sosfilt(butter(o,c,'high',fs=SR,output='sos'),x)
def bus():return np.zeros((2,N))
def add(b,x,t,g=1,pan=0):
    i=int(t*SR); x=x[:max(0,N-i)]
    b[0,i:i+len(x)]+=x*g*np.cos((pan+1)*np.pi/4); b[1,i:i+len(x)]+=x*g*np.sin((pan+1)*np.pi/4)
T=lambda d:np.arange(int(d*SR))/SR
def keys(m,d,v):   # piano elektrik FM lembut
    t=T(d+1.2); w=2*np.pi*f(m)*t
    x=np.sin(w+(.9*v)*np.exp(-t*5)*np.sin(w)+.25*v*np.exp(-t*14)*np.sin(7*w))
    return x*np.minimum(t/.004,1)*np.exp(-t*1.5)*np.clip((d+1.2-t)/.6,0,1)
def pad(m,d):
    t=T(d+.8); x=sum(sum(np.sin(2*np.pi*f(m)*dt*k*t+k*dt*9)/k**1.7 for k in range(1,7)) for dt in(.997,1,1.0035))
    return x*np.clip(t/.7,0,1)*np.clip((d+.8-t)/.8,0,1)
# Fm9  Dbmaj9  Abmaj9  Eb6/9 (satu bar = 2s)
CH=[([53,60,63,67,68],29),([53,56,60,63,65],25),([55,58,60,63,67],32),([55,58,60,65,67],27)]
K,PD,BS,DR,HT=[bus() for _ in range(5)]
duck=np.ones(N)
def full(b):return 2<=b<16
for b in range(17):
    ch,root=CH[b%4] if b<16 else CH[0]; t0=b*2.
    for j,m in enumerate(ch):
        add(PD,pad(m,2),t0,.05 if b<2 else .038,(-1)**j*.6)
    if b==16:
        for j,m in enumerate(ch):add(K,keys(m,2,.6),t0+j*.03,.17,(j-2)*.2)
        add(BS,np.sin(2*np.pi*f(root+12)*T(1.8))*np.exp(-T(1.8)*1.5),t0,.4); continue
    hits=[(0,.9),(.75,.5),(1.25,.6)] if b>=2 else [(0,.6)]
    for h,v in hits:
        for j,m in enumerate(ch):add(K,keys(m,.5 if h else .7,v),t0+h+j*.006,.12*v,(j-2)*.22)
    mel=[(0,ch[4]+12),(.5,ch[2]+12),(1,ch[3]+12),(1.5,ch[1]+12)] if b%2==0 else [(.25,ch[3]+12),(1,ch[4]+12),(1.75,ch[2]+12)]
    for h,m in mel:add(K,keys(m,.5,.35),t0+h,.07,.35 if h<1 else -.35)
    if full(b):
        for h,o,l in[(0,12,.42),(.75,12,.2),(1.,12,.36),(1.75,24,.2)]:
            t=T(l+.08); x=np.tanh(1.6*np.sin(2*np.pi*f(root+o)*t))*np.minimum(t/.006,1)*np.clip((l+.08-t)/.08,0,1); add(BS,lp(x,420),t0+h,.34)
        lite=b in(9,)  # nafas sebelum 'Siapkan look'
        for q in range(4):
            tt=t0+q*.5
            if not lite or q==0:
                t=T(.32); add(DR,np.sin(2*np.pi*(47*t+ (95/32)*(1-np.exp(-32*t))))*np.exp(-t*9)*np.minimum(t/.002,1),tt,.62)
                i=int(tt*SR);n=int(.34*SR);duck[i:i+n]=np.minimum(duck[i:i+n],.45+.55*np.linspace(0,1,len(duck[i:i+n]))**1.3)
            add(HT,hp(rng.normal(size=int(.09*SR)),7500)*np.exp(-T(.09)*55),tt+.25,.075,.2)
            if q%2:
                x=rng.normal(size=int(.22*SR)); add(HT,lp(hp(x,1100),6500)*np.exp(-T(.22)*24),tt,.085)
        for s in range(8):add(HT,hp(rng.normal(size=int(.04*SR)),9500)*np.exp(-T(.04)*90),t0+s*.25+(.012 if s%2 else 0),.022,-.4)
for t0 in(3.,21.):   # riser lembut ke 4s dan 22s
    x=rng.normal(size=SR); add(HT,hp(x,3500)*np.linspace(0,1,SR)**3,t0,.05)
L=int(2.2*SR); ir=np.stack([lp(rng.normal(size=L),5200)*np.exp(-np.arange(L)/SR*2.6) for _ in(0,1)]); ir/=np.sqrt((ir**2).sum(1,keepdims=True))
mus=(np.stack([lp(c,2600) for c in PD])+K); wet=np.stack([hp(fftconvolve(mus[c],ir[c])[:N],220) for c in(0,1)])
mix=(mus+.32*wet)*duck+BS*duck+DR+HT+.05*np.stack([fftconvolve(HT[c],ir[c])[:N] for c in(0,1)])
mix=np.stack([hp(c,28) for c in mix]); mix[:,-int(.5*SR):]*=np.linspace(1,0,int(.5*SR))
mix=np.tanh(mix/np.abs(mix).max()*1.5); mix*=.8/np.abs(mix).max()
wavfile.write(sys.argv[1],SR,(mix.T*32767).astype(np.int16))
