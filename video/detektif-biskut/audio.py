# Muzik detektif dan kesan bunyi, semuanya dijana dengan kod
import numpy as np, wave, sys
sr=44100;D=18.6;N=int(sr*D);o=np.zeros(N+sr*2);rng=np.random.default_rng(8)
def add(t,x,v):
    i=int(t*sr);n=min(len(x),len(o)-i);o[i:i+n]+=x[:n]*v
T=lambda d:np.arange(int(sr*d))/sr
def pizz(f,d=.35): t=T(d);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(9+5*k))/k for k in(1,2,3,4))*np.minimum(1,t*500)
def brass(f,d): t=T(d);return sum(np.sin(2*np.pi*f*k*t+.3*np.sin(33*t))/k for k in range(1,8))*np.minimum(1,t*40)*np.exp(-t*2.2)*.5
def noise(d,a,b):
    n=int(sr*d);F=np.fft.rfft(rng.normal(size=n));q=np.fft.rfftfreq(n,1/sr);F[(q<a)|(q>b)]=0;x=np.fft.irfft(F,n);return x/np.abs(x).max()
def sweep(a,b,d,k): t=T(d);return np.sin(2*np.pi*(a*t+(b-a)*t*t/(2*d)))*np.exp(-t*k)
hz=lambda n:440*2**((n-69)/12)
b=.2
riff=[45,0,52,0,57,56,55,0,54,0,52,0,51,0,52,0]
for k in range(int(10.6/b)):
    t=k*b;n=riff[k%16]
    if n:add(t,pizz(hz(n)),.34)
    if k%4==2:add(t,noise(.04,2500,6000)*np.exp(-T(.04)*90),.3)   # petik jari
    if k%2==0:add(t,noise(.03,8000,15000)*np.exp(-T(.03)*100),.08)
def dun(t):
    for n in(45,51,57):add(t,brass(hz(n),1.0),.17)
    add(t,sweep(110,45,.5,6),.6)
for t in(.0,4.1,7.2,9.5):dun(t)
for t in(2.4,5.2,8,10.6):add(t-.1,noise(.3,600,6000)*np.sin(np.pi*T(.3)/.3)**2,.35)
pop=sweep(350,1000,.12,28)
for t in(1,2.6,2.95,5.4,5.7,8.2,8.45,15.1,15.7,16.3):add(t,pop,.4)
add(6.5,sweep(120,520,.5,2),.3)                                     # sudu gergasi naik
t=T(.55);f=620+260*np.sin(np.pi*t/.55);ph=2*np.pi*np.cumsum(f)/sr     # meow
add(8.5,(np.sin(ph)+.5*np.sin(2*ph)+.3*np.sin(3*ph))*np.sin(np.pi*t/.55)**.7,.16)
add(10.6,noise(3.0,60,400),.05)
for k in range(3):add(10.7+k,np.sin(2*np.pi*1000*T(.07)),.14)
for t0 in(10.85,11.55):x=T(.5);add(t0,noise(.5,90,700)*np.sin(np.pi*x/.5)*(.5+.5*np.sign(np.sin(2*np.pi*32*x))),.28)  # dengkur
add(11.75,sweep(300,700,.3,8),.25)
for k in range(6):add(12.25+k*.22,noise(.08,700,3500)*np.exp(-T(.08)*35),.4)   # kunyah
dun(13.6);dun(14.0);add(13.6,noise(.5,800,9000)*np.exp(-T(.5)*9),.35)
M=[0,4,7,12,7,4]
for k in range(18):
    t=15+k*b;r=[60,65,67][(k//6)%3];add(t,pizz(hz(r+M[k%6])),.28)
    if k%2==0:add(t,pizz(hz(r-12)),.35)
    if k%4==0:add(t,sweep(130,45,.25,13),.6)
    if k%4==2:add(t,noise(.12,1000,6000)*np.exp(-T(.12)*30),.28)
o=o[:N];q=int(sr*.3);o[-q:]*=np.linspace(1,0,q);o=np.tanh(o*1.3);o*=.88/np.abs(o).max()
f=wave.open(sys.argv[1],'wb');f.setnchannels(1);f.setsampwidth(2);f.setframerate(sr);f.writeframes((o*32767).astype('<i2').tobytes())
