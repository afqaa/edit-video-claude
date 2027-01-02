import numpy as np,wave
sr=44100;D=16;n=sr*D;L=np.zeros(n+sr*2);rng=np.random.default_rng(4)
def add(t,x,g):
    i=int(t*sr);L[i:i+len(x)]+=x*g
T=lambda d:np.arange(int(d*sr))/sr
noise=lambda d:rng.standard_normal(int(d*sr))
hp=lambda x:np.diff(x,prepend=0)
def lp(x,k):return np.convolve(x,np.ones(k)/k,'same')
def kick():t=T(.3);return np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*30))))*np.exp(-t*12)
def clap():t=T(.2);return lp(hp(noise(.2)),3)*np.exp(-t*24)
def hat():t=T(.06);return hp(noise(.06))*np.exp(-t*70)
def mar(f):t=T(.5);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*4*f*t)*np.exp(-t*25))*np.exp(-t*9)*np.minimum(1,t*400)
def bass(f):t=T(.24);return np.tanh(2*np.sin(2*np.pi*f*t))*np.exp(-t*6)*np.minimum(1,np.minimum(t*200,(.24-t)*80))
def whoosh():t=T(.7);x=noise(.7);return lp(x,12)*np.sin(np.pi*t/.7)**3
def crunch():
    x=np.zeros(int(.4*sr))
    for k in range(26):
        i=int(rng.random()**1.6*.3*sr);m=int(.012*sr);x[i:i+m]+=hp(noise(.012))*np.exp(-np.arange(m)/m*5)*rng.uniform(.4,1)
    return x
m2f=lambda m:440*2**((m-69)/12)
ch=[(48,[72,76,79,84]),(45,[69,72,76,81]),(41,[69,72,77,81]),(43,[71,74,79,83])]
pat=[0,2,1,3,None,2,3,1]
for b in range(30):
    t=b*.5;r,c=ch[(b//4)%4]
    full=t>=2.5
    if full or b%2==0:add(t,kick(),.55)
    if full and b%2:add(t,clap(),.28)
    for h in range(2):
        if full:add(t+h*.25,hat(),.10 if h else .05)
        add(t+h*.25,mar(m2f(c[pat[(b*2+h)%8]])) if pat[(b*2+h)%8] is not None else np.zeros(2),.2)
    if full:add(t,bass(m2f(r-12)),.2);add(t+.25,bass(m2f(r)),.12)
for c in(2.5,6.5,9.5,12):add(c-.36,whoosh(),.9)
for c in(1,3,3.5,7.5,9.75,10.25,10.75,13):add(c,mar(m2f(96)),.10)
for c in(4,8.5,8.62,13):add(c,crunch(),.4)
for m in(60,72,76,79,84):add(15,mar(m2f(m)),.16)
add(15,kick(),.5)
x=L[:n];x[-sr//4:]*=np.linspace(1,0,sr//4);x=np.tanh(x*1.2);x*=.85/abs(x).max()
w=wave.open('a.wav','wb');w.setparams((1,2,sr,0,'NONE',''));w.writeframes((x*32767).astype('<i2').tobytes())
