"""归汴 · Original short film score, generated entirely from oscillators and noise."""
import os
for k in ('OPENBLAS_NUM_THREADS','MKL_NUM_THREADS','OMP_NUM_THREADS','NUMEXPR_NUM_THREADS'):
    os.environ[k]='1'
import math, time
from pathlib import Path
import numpy as np
from scipy import signal, ndimage
from scipy.io import wavfile

R=48000
N=R*36
tau=math.tau
rng=np.random.default_rng(1643)
u=rng.uniform
sin=np.sin
exp=np.exp
pi=np.pi
t0=time.process_time()
T=np.arange(N,dtype='f')/float(R)
def ts(d): return T[:min(N,round(d*R))]
def curve(t,*knots):
    return np.interp(t,knots[::2],knots[1::2]).astype('f')
def noise(t): return rng.standard_normal(t.size,dtype='f')
def rms(x): return float(np.sqrt(np.mean(x*x,dtype='d')))
def db(x): return float(round(20*np.log10(rms(x)+1e-8),1))
def shape(x,lo,hi):
    if lo and hi: cut,kind=[lo,hi],'bandpass'
    elif lo: cut,kind=lo,'highpass'
    else: cut,kind=hi,'lowpass'
    return signal.sosfilt(signal.butter(2,cut,btype=kind,fs=R,output='sos'),x).astype('f')
def wind(t,lo,hi):
    x=shape(noise(t),lo,hi)
    return x/max(.00001,rms(x))
def wobble(t,rate=10):
    n=round(len(t)*rate/R)+2
    return np.interp(t,np.arange(n)/rate,rng.standard_normal(n)).astype('f')
def env(t,attack,release):
    return np.minimum(1,t/attack)*np.minimum(1,(t[-1]-t)/release)
def bell(t,attack,decay):
    return (1-exp(-t/attack))*exp(-t/decay)
def theta(f): return (np.cumsum(f,dtype='d')*(tau/R)).astype('f')
def hz(n): return 440*2**((n-69)/12)
def zero(): return np.zeros((2,N),'f')
room=zero()
strings,flutes,plucks,drums,ambience,foley=[zero() for i in range(6)]
def play(bus,start,sample,level,pan=0,wet=.25):
    i=round(R*start)
    if i>=N: return
    if i<0: sample=sample[-i:];i=0
    s=sample[:N-i]*level
    for k,w in enumerate([1-pan,1+pan]):
        part=s*math.sqrt(max(0,w))
        bus[k,i:i+len(s)]+=part
        if wet: room[k,i:i+len(s)]+=part*wet

# An ensemble of bowed voices. Individually tuned moving partials and bow noise.
def bow(at,d,pitch,vol,pan,attack=.53,rel=.55,arc=.35,sharp=0):
    t=ts(d+rel)
    a=np.sin(np.minimum(1,t/attack)*pi*.5)**1.6
    a*=np.cos(np.clip((t-d)/rel,0,1)*pi*.5)**1.8
    a*=1+arc*(t/d-.6)
    for j in range(3):
        f=hz(pitch+([-.081,.015,.083][j]+u(-.019,.019)))
        v=sin(t*u(26,32)+u(-pi,pi)+wobble(t,4)*.16)
        ph=theta(f*(1+.0029*v+.002*wobble(t,4)+.0005*wobble(t,37)))
        x=0.
        for m,w in enumerate([1,.57,.35,.26,.19,.16,.13,.115,.081,.067,.06,.04],1):
            if f*m>3500+1300*sharp: break
            x+=w*(1+sharp*.041*m)*sin(m*ph+u(0,tau))
        x*=1+.085*wobble(t,6)
        x+=.04*wind(t,700,3400)
        play(strings,at+u(-.03,.03),x*a,vol*.53,pan+[-.34,.25,.08][j],.65)
def chord(at,d,notes,v,att=.53,rel=.55,rise=.4,bright=0):
    for j,n in enumerate(notes):
        bow(at,d,n,v*[1.13,.72,.67,.57,.5][j],[0,-.29,.28,-.23,.24][j],
            att*u(.8,1.16),rel*u(.93,1.1),rise,bright)
# Dizi with a xiao-like, soft low register. Delayed vibrato, pitch envelopes and breath.
def dizi(at,d,p,vol=1,bend=0,end=0,pan=-.11,gentle=False):
    t=ts(d+.116)
    up=.084 if gentle else .044
    f=hz(p)
    start=min(d*.38,.104)
    rise=curve(t,0,bend if bend else -.25,start*.33,bend*.7-.08,start,.04,
               d*.77,-.01,d,.52*end,d+.105,end-.26)
    vib=sin(t*u(29,34)+u(0,tau)+.26*wobble(t,5))
    sustain=curve(t,0,.1,.24,.3,.46,.93,.75,1.2)
    drift=.019*wobble(t,16)+.009*wobble(t,52)+.113*vib*sustain
    ph=theta(f*2**((rise+drift)/12))
    a=1-exp(-t/up*2.0)
    a*=curve(t,0,.79,d*.12,1,d*.3,.91,d*.62,1,d*.9,.86,d,.69,d+.06,.21,d+.115,0)
    a*=1+.029*wobble(t,18)+.05*sustain*vib
    tongue=exp(-t/.085)
    b=.8+.2*a+.05*wobble(t,8)+.16*tongue
    x=sin(ph)+(.256-.065*gentle)*b*sin(2*ph+.5)+.142*b*b*sin(3*ph-.67)
    x+=(.059+.044*tongue)*sin(4*ph+.2)+.041*sin(5*ph+1.4)+.019*sin(6*ph-.54)
    x+=.012*wind(t,4700,6300)*sin(2*ph)+.034*wind(t,900,3400)
    x+=(.032+.137*tongue)*wind(t,380,1460)
    play(flutes,at,x*a*env(t,.012,.024),vol*.103,pan,.45)
    if d>.48:
        t=ts(.14)
        play(flutes,at-.097,wind(t,550,2420)*sin(t*pi/.14)**2,.003*vol,pan,.35)
# The bridge transmits string partials with a small stiffness correction, a
# second coupled course and a short soundboard resonance on each attack.
def pluck(at,p,vol=1,pan=.22,pipa=False,bend=0,tail=1):
    f=hz(p+u(-.038,.038))
    life=tail*(.265 if pipa else .735)*(246/f)**.31
    t=ts(min(4.9,life*5+.07))
    tension=.003*exp(-t/.034)+.00047*sin(t*29)
    if bend:
        tension+=bend*.058*curve(t,0,0,.155,0,.24,.23,.35,.97,.39,1,.55,.94,.67,.49,.71,.05,.92,0)
    ph=theta(f*(1+tension))
    x=0.
    pos=u(.105,.157) if pipa else u(.158,.235)
    coeff=u(1e-5,4.5e-5)
    for m in range(1,17):
        if f*m>6800: break
        nt=min(len(t),int(R*life*5/(1+(m-1)*.265)))
        tk=t[:nt]
        amp=math.sin(m*pi*pos)/math.sin(pi*pos)/m**(1.03 if pipa else 1.22)
        amp*=u(.87,1.1)*(.7+.3/(1+((f*m-630)/250)**2))
        part=ph[:nt]*(m*math.sqrt(1+coeff*m*m))
        a=amp*exp(-(1+(m-1)*.265)/life*tk)
        y=sin(part+.37)
        if m<4: y+=.225*sin(part*.9979+.18)
        if m==1:
            x=np.zeros_like(t)
        x[:nt]+=a*y
    x*=env(t,.0023 if pipa else .003,.078)
    k=ts(.076)
    x[:len(k)]+=(.22*wind(k,560,2500)+.095*wind(k,2400,6200))*bell(k,.0009,.008)
    x[:len(k)]+=.21*(sin(2*pi*265*k)+.75*sin(2*pi*528*k))*bell(k,.0019,.016)
    play(plucks,at,x,.092*vol,pan+u(-.05,.05),.39)
def pattern(start,beat,phrase,v=1,pan=.25,pipa=False):
    for b,p,g,*bend in phrase:
        pluck(start+b*beat+u(-.009,.009),p,g*v,pan,pipa,*bend)
def melody(start,beat,phrase,v=1,soft=False):
    for b,d,p,g,*extra in phrase:
        dizi(start+b*beat,d*beat,p,v*g,*extra,gentle=soft)
def sweep(at,length,pitches,v,pan=-.4):
    for j,p in enumerate(pitches):
        i=j/(len(pitches)-1)
        pluck(at+length*(i**.87)+u(-.004,.004),p,v*(.62+.38*i),pan+.43*i,False,0,.64)
def meter(name,x):
    print(name,round(time.process_time()-t0,2),'s cpu, dB RMS and peak',db(x),round(float(np.max(np.abs(x))),3),flush=True)
    print('  ',[db(x[:,int(R*a):int(R*b)]) for a,b in zip(points,points[1:])])
points=[0,5.5,11,15,19.95,22,27,33,36]

# AIR · Riverward   8 + 8 beats @ 87 3/11, then a shortened six-beat phrase.
chord(.04,2.83,[38,45,57,64],.015,.94,.96)
chord(2.57,2.79,[35,54,57,62],.016,.59,.79)
chord(5.32,2.91,[31,50,59,66],.016,.53,.69)
chord(8.03,2.84,[33,52,57,62],.017,.67,.84)
chord(10.83,2.06,[35,50,57,66],.019,.48,.54)
chord(12.81,2.23,[33,52,59,64],.021,.47,.51,.92)
meter("Opening strings",strings)
q=5.5/8
main=[(1.25,.48,66,.77,-.8), (1.75,1.05,69,1.02,-.26,.33),
      (2.87,.33,71,.85),(3.26,1.27,74,.99,-.48,-.37),
      (4.62,.45,71,.8,.46),(5.12,1.46,69,.89,.22,-.49)]
melody(.14,q,main,.97,True)
melody(5.5,q,[(0,.76,66,.91,-1.45),(.83,.29,69,.85),(1.17,1.22,71,1,-.42,.3),
    (2.45,.42,74,.9),(2.91,.63,76,.8,-.44,-.48),(3.6,1.21,74,.88,.15),
    (5.18,.42,69,.72), (5.65,.82,71,.86,-.48),(6.55,.21,69,.69),(6.85,.91,66,.78,.45,-.45)],.96)
melody(11,2/3,[(.26,.61,69,.91,-1.4),(.95,1.08,71,.99,-.15,-.35),
    (2.08,.37,69,.81),(2.52,.41,66,.75),(3.04,1.46,64,.83,.57,-.56)],.95,True)
pattern(.15,q,[(0,50,1.08),(.31,57,.61),(.52,62,.72),(.81,69,.41),
    (1.5,45,.59),(2,54,.65),(2.5,62,.48),(3.89,47,.92),(4,54,.56),
    (4.51,62,.57),(5.54,54,.53),(6.45,66,.59,2),(7.28,64,.69),(7.55,62,.48)])
pattern(5.49,q,[(0,43,.94),(.36,50,.55),(.54,59,.61),(1,62,.68),(1.51,66,.4),
    (2.52,59,.52),(3.52,50,.63),(4,45,.91),(4.36,52,.5),(4.51,57,.59),(5,64,.52,2),
    (6.1,52,.6),(7.03,57,.55),(7.54,64,.68)])
pattern(5.52,q,[(1.73,54,.44),(2,59,.62),(2.5,62,.41),(3.38,66,.46),
    (4.85,74,.33),(5.12,71,.46),(6.26,69,.38),(7.6,64,.38)],1,-.38,True)
pattern(11,2/3,[(0,47,.91),(.54,54,.48),(1,62,.68),(1.5,59,.41),(2.,66,.63),(2.51,62,.47),
    (3,45,.95),(3.49,52,.58),(4,57,.56),(4.52,62,.45),(5,64,.63),(5.51,69,.55)])
sweep(10.65,.31,[54,57,59,62,66,69],.52)
sweep(14.57,.36,[74,71,69,66,64,62,59,57,54,50,47],.72,.03)
meter("Opening plucks",plucks)
meter("Opening flute",flutes)

# WEIGHT · Against the current. A low double-headed drum, muted wood
# and pipa answering each other. Leave the scrape itself exposed.
def drum(at,v=1,high=False,pan=0):
    d=.58 if high else 1.36
    t=ts(d)
    fund=(102 if high else 62)*u(.97,1.04)
    ph=theta(fund*(1+.54*exp(-t/.034)+.08*exp(-t/.15)))
    x=0.
    for m,w,dec in [(1,1,.207),(1.53,.5,.134),(1.98,.31,.174),(2.29,.2,.103),(3.68,.19,.053),(4.13,.11,.08)]:
        x+=sin(ph*m+u(-.24,.24))*w*bell(t,.0014,dec*(.51 if high else 1))
    x+=.46*wind(t,143,582)*bell(t,.0019,.035)+.19*wind(t,530,2700)*bell(t,.0004,.018)
    play(drums,at,x*env(t,.0009,.045),(.186 if high else .242)*v,pan,.43)
def knock(bus,at,v,f=456,pan=.12,wet=.27,openwood=1):
    t=ts(.25)
    x=0.
    for m,w in [(1,1),(1.71,.54),(2.6,.41),(3.27,.19)]:
        x+=w*sin(t*tau*m*f*u(.99,1.01))*bell(t,.0007,.039*openwood/math.sqrt(m))
    x+=wind(t,f*.42,4*f)*bell(t,.0005,.009)*.68
    play(bus,at,x*env(t,.0005,.041),v,pan,wet)
def chime(bus,at,f,v,pan,tail=1):
    t=ts(min(5,3.08*tail))
    x=0.
    for m,w in [(1,1),(1.004,.31),(2.01,.46),(2.67,.21),(3.98,.17),(5.88,.11),(7.01,.06)]:
        if m*f>10300: break
        x+=w*sin(t*tau*f*m+u(0,pi))*bell(t,.0017,.59*tail/(m**.73))
    x+=.112*wind(t,1890,6510)*bell(t,.001,.016)
    play(bus,at,x*env(t,.001,.05),v,pan,.57)
chord(14.84,1.68,[35,42,50,59],.032,.17,.37,.61,1)
chord(16.32,1.51,[31,38,50,57],.033,.2,.48,.46,1)
chord(17.79,1.33,[33,40,52,59],.034,.27,.33,.48,1)
chord(18.99,1,[30,42,49,59,64],.033,.25,.32,.78,1)
bow(19.29,1.5,30,.033,-.05,.7,.84,.35,.26)
bow(20.4,1.55,42,.021,.01,.75,.41,.83,.18)
for t,g in [(14.01,.44),(14.68,.36),(15.,1),(15.765,.7),(16.5,.97),(17.24,.77),
            (17.995,.92),(18.5,.69),(18.98,.99),(19.45,.64),(19.99,1.2),(21.92,.73)]:
    drum(t,g,False,u(-.07,.07))
for t,g in [(14.84,.43),(15.49,.69),(15.99,.57),(16.26,.61),(16.74,.45),(17,.77),
            (17.63,.4),(17.75,.62),(18.24,.46),(18.72,.65),(19.205,.6),(19.625,.57),(19.768,.79)]:
    drum(t,g,True,u(.08,.28))
for a in [15,16.5,18]:
    for b,v in [(.25,.58),(.62,.81),(.727,.43),(1.123,.71),(1.371,.53)]:
        knock(drums,a+b+u(-.007,.007),.095*v,u(385,488),-.37,.3)
for st,pitches in [(15,[47,54,59,62,59,54]),(16.5,[43,50,59,62,66,62]),(18,[45,52,57,64])]:
    for j,p in enumerate(pitches):
        pluck(st+j*.25+u(-.01,.01),p,u(.67,.91),-.24,True)
    pluck(st,pitches[0]-12,.99,.11,False,0,.56)
    pluck(st+.745,pitches[0],.69,.37,False,0,.54)
for i in range(11):
    pluck(18.954+.085*i+u(-.006,.006),[54,59,61,66][i//3],.58+i*.037,-.28,True,0,.55)
sweep(19.696,.27,[74,71,69,66,64,61,59,54,47,42],.71)
# A single distant struck bronze boss trailing out over the wash of water.
chime(drums,19.977,185,.046,-.26,1.3)

# RETURN · Bells at the gate, a quiet answer, then the opening tune broadened.
chord(21.8,2.54,[38,45,54,62],.022,.45,.8,.19)
chord(24.25,1.43,[31,50,59,66],.018,.48,.56,.39)
chord(25.46,1.48,[33,52,57,64],.021,.33,.67,.57)
chord(26.69,2.63,[38,45,54,64,69],.023,.51,.74,.62)
chord(29.04,1.45,[31,50,59,62,66],.022,.46,.76,.54)
chord(30.56,1.33,[33,52,57,64],.021,.38,.78,.27)
chord(31.7,1.55,[38,45,54,62,69],.023,.42,1.84,-.39)
sweep(21.61,.39,[45,50,54,57,59,62,64,66,69],.69)
q=.625
pattern(22,q,[(0,38,1.01),(.36,50,.56),(.57,57,.7),(1,62,.61),(1.55,66,.57),
    (2.18,69,.64,2),(3,57,.58),(3.53,62,.62),(4,43,.91),(4.51,50,.57),
    (5,59,.68),(5.52,62,.56),(6,45,.84),(6.41,57,.67),(6.68,64,.57),(7.02,69,.62)])
melody(22,q,[(.22,1.51,64,.77,-.91), (1.78,1.04,66,.86,-.38,.4),
    (2.91,.62,69,.76), (3.62,1.68,71,.91,-.66,-.51),(5.38,.33,69,.71),(5.76,1.03,66,.79,-.36,-.7)],1,True)
sweep(26.59,.39,[50,54,57,59,62,66,69,71,74],.6)
q=.75
melody(27,q,[(0,.44,66,.86,-1.07),(.53,1.08,69,1,-.36,.27),(1.69,.33,71,.9),
    (2.07,1.46,74,1.03,-.64,-.32),(3.59,.33,71,.91,.5),(4,1.09,69,.94,-.24,-.37),
    (5.37,.55,66,.86,-.49),(6,.31,64,.79),(6.4,1.87,62,.9,.6,-.14)],1.08,True)
pattern(27,q,[(0,38,1.1),(.06,50,.76),(.43,57,.65),(.69,62,.53),(1.51,57,.58),(2,54,.66),
   (2.21,62,.52),(2.52,66,.58),(3,43,.93),(3.48,50,.59),(3.79,59,.6),(4.01,62,.62),
   (4.5,66,.49),(5,45,.97),(5.54,57,.62),(5.68,64,.58),(6.09,69,.49),
   (6.42,38,.96),(6.47,50,.79),(6.54,57,.58),(6.64,62,.62),(7,66,.63),(7.51,69,.52)])
pattern(27,q,[(.97,62,.47),(1.52,66,.54),(2.06,69,.49),(3.22,74,.43),(3.58,71,.37),
              (4.2,69,.41),(5.49,66,.46),(6.1,64,.41)],1,-.39,True)
pluck(33.04,74,.66,-.13,False,0,1.91)
chime(plucks,33.06,hz(86),.018,.24,1.42)
meter("All strings",strings)
meter("All plucks",plucks)
meter("All flutes",flutes)
meter("Percussion",drums)

# LOCATION · Distant air, leaves and reed beds shift with the camera.
for side in [-1,1]:
    a=curve(T,0,0,.39,.012,4,.008,7,.003,12,.003,16,0,22,.002,27,.005,31,.003,35.8,0)
    s=wind(T,84,412)+wind(T,430,1790)*.36+wind(T,2400,6100)*.125
    play(ambience,0,s*a*(1+.19*wobble(T,1.45)),.81,.83*side,0)
def bird(at,p,w,pan,vol,kind):
    t=ts(w)
    if kind==0: g=curve(t,0,.91,.32*w,1.14,.5*w,1.1,.88*w,.9,w,.83)
    if kind==1: g=curve(t,0,.68,.27*w,.91,.74*w,1,w,1.25)
    if kind==2: g=curve(t,0,1.24,.17*w,1,.87*w,.75,w,.66)
    g+=.017*sin(t*201)*curve(t,0,.12,.66*w,1,w,.42)+.003*wobble(t,102)
    ph=theta(g*p)
    a=sin(pi*t/(w+.0001))**1.27
    x=sin(ph)+.145*sin(ph*2)+.052*sin(ph*3)+wind(t,p*.7,p*2)*.065
    play(ambience,at,a*x,vol,pan,.56)
for at,p,pan,vol in [(.27,2317,.48,.026),(1.46,1880,-.59,.013),
                     (3.69,2450,.56,.019),(5.17,2150,-.47,.011),
                     (26.07,2260,-.58,.01),(32.67,1870,.34,.011)]:
    for delay,pf,g,d,k in [(0,1,.85,.145,1),(.208,1.05,1,.21,0),(.53,.94,.67,.116,2)]:
        bird(at+delay+u(-.03,.03),p*pf,d*u(.8,1.18),pan,vol*g*.84,k)
for j in range(5): bird(.96+j*.081,2500-j*78,.069,.41,.016-j*.0025,2)
# Water: a broad wash plus individual air cavities travelling up through the surface.
for side in [-1,1]:
    a=curve(T,0,0,4.62,0,5.8,.003,9,.011,11,.013,14.7,.009,15.3,.015,
            18.1,.017,19.4,.012,20.25,.019,21.77,.014,22.16,.01,23.8,0)
    s=wind(T,110,590)*.86+wind(T,550,1800)*.52+wind(T,1780,5800)*.27
    play(ambience,0,s*a*(1+.23*wobble(T,2)+.086*wobble(T,14)),.74,.84*side,0)
def bubbles(at,d,n,pan,level):
    for _ in range(n):
        p=u(285,1260)
        t=ts(u(.035,.098))
        ph=theta(p*(1+.32*t/t[-1]+.021*wobble(t,107)))
        s=sin(ph)+.19*sin(2*ph)
        play(foley,at+u(0,d),s*bell(t,.003,t[-1]*.165),level*u(.4,1),pan+u(-.17,.17),.11)
def splash(at,v,pan):
    t=ts(.91)
    s=wind(t,69,309)*bell(t,.043,.139)+.56*wind(t,481,1622)*bell(t,.041,.158)
    s+=.28*wind(t,1820,6300)*bell(t,.12,.176)
    s*=1+.29*wobble(t,22)+.19*wobble(t,61)
    play(foley,at,s*env(t,.007,.07),.105*v,pan,.23)
    bubbles(at+.03,.39,16,pan,v*.041)
    for j in range(18):
        t=ts(.072)
        s=wind(t,u(1200,2700),u(3400,7000))*bell(t,.002,.009)
        play(foley,at+u(.11,.56),s,.023*v,pan+u(-.21,.21),.14)
bubbles(6.41,15.5,154,-.17,.015)
for at,v,pan in [(6.15,.26,.6),(7.9,.33,-.49),(9.6,.4,.34),(11.1,.49,-.36),
                 (12.38,.42,-.52),(13.81,.48,-.21),(15.11,.95,-.59),(16.08,.71,.52),
                 (16.64,.88,-.32),(17.45,.88,.18),(18.3,1.03,-.28),(19.15,.68,.58),
                 (20.19,1,.42),(20.71,.81,-.44),(21.47,.77,-.33),(22.07,.61,.12)]:
    splash(at,v,pan)
# Soft shoes on a towpath, heel and toe separated; shell grit underfoot.
for i in range(10):
    at=5.55+.529*i+u(-.024,.024)
    v=.79*math.sin(.245*i+.34)*(.84 if i%2 else 1)
    pan=-.33+i*.066+(-.065 if i%2 else .065)
    t=ts(.25)
    x=.74*wind(t,85,276)*bell(t,.008,.051)+.41*wind(t,550,1700)*bell(t,.012,.039)
    x+=.29*wind(t,2000,6800)*bell(t,.035,.058)*(1+.42*wobble(t,119))
    play(foley,at,x*env(t,.002,.04),.102*v,pan,.14)
    play(foley,at+.099,x[::-1],.024*v,pan,.17)
    for k in range(7):
        t=ts(.03)
        play(foley,at+u(.006,.131),wind(t,1480,4710)*bell(t,.0005,.005),v*u(.011,.026),pan,.1)
# Nonverbal distant crowd bed, made from noise bands with shifting resonances.
for side in [-1,1]:
    for at,d in [(10.41,5.69),(21.89,5.73)]:
        t=ts(d)
        s=np.zeros_like(t)
        for j in range(11):
            q=u(.77,1.26)
            w=wind(t,156*q,298*q)+wind(t,417*q,619*q)*.66
            w+=wind(t,735*q,952*q)*.57+wind(t,1180*q,1618*q)*.22
            s+=w*np.clip(.3+.76*wobble(t,u(3,8)),0,1)
        play(ambience,at,s*env(t,.91,1.27),.0048,side*.63,.28)
# Short rising wood strains as a rope comes under tension, followed by rasp.
def strain(at,d,v,pan,f,scrape=False):
    t=ts(d)
    a=np.minimum(1,t/(d*.15))*np.minimum(1,(t[-1]-t)/(d*.31))
    a*=.78+.19*wobble(t,27)+.11*wobble(t,81)
    r=curve(t,0,.69,.33*d,1,.49*d,.92,.69*d,1.18,d,.86)
    r+=.046*wobble(t,43)+.058*sin(t*127)
    ph=theta(f*r)
    x=sin(ph)+.55*sin(1.96*ph)+.31*sin(3.03*ph)+.21*sin(4.87*ph)
    x+=.31*wind(t,452,1721)+.36*wind(t,195,505)
    if scrape:
        x+=.73*wind(t,67,308)+.38*wind(t,386,1180)+.2*wind(t,2380,4900)
    play(foley,at,x*a,v,pan,.28)
    for j in range(round(25*d)):
        b=(j/(25*d))**.89
        knock(foley,at+d*b,v*u(.27,.91),u(248,670),pan+.09*b,.21,.53)
for at,v,pan in [(11.38,.038,-.47),(13.77,.051,.32),(15.02,.105,-.49),(15.94,.078,.35),
                 (16.56,.082,-.44),(17.37,.086,.26),(18.25,.084,-.19),(19.07,.065,.41)]:
    knock(foley,at,v,197,pan,.35,1.42)
    knock(foley,at+.043,v*.46,352,pan,.34,.67)
for at,d,v,p in [(12.58,.59,.02,201),(16.43,.69,.045,248),(17.24,.47,.041,329),
                 (17.89,.73,.043,317),(18.68,.37,.035,396)]:
    strain(at,d,v,.44,p)
knock(foley,19.97,.146,176,.17,.39,1.55)
strain(19.88,.83,.058,.14,128,True)
strain(20.21,.74,.045,-.24,237,True)
knock(foley,20.84,.082,235,-.32,.36,1.17)
# Hooves pass from screen right to left. Small bronze harness bells swing in pairs.
for i,at in enumerate([22.36,23.00,23.61,24.21,24.78,25.33,25.88,26.44]):
    pan=.75-.202*i
    v=[.51,.74,.97,1,.92,.82,.55,.22][i]
    for delay,p,g in [(0,294,.86),(.122,317,.63),(.319,242,.82),(.384,275,.42)]:
        start=at+delay+u(-.019,.019)
        knock(foley,start,v*g*.14,p*u(.92,1.06),pan,.27,1.05)
        t=ts(.23)
        play(foley,start,wind(t,91,269)*bell(t,.006,.042),.082*v*g,pan,.25)
    chime(foley,at+.085,hz(88)*u(.99,1.01),v*.024,pan,.36)
    if i%2:
        chime(foley,at+.272,hz(93)*u(.99,1.01),v*.017,pan,.32)
        chime(foley,at+.35,hz(95)*u(.99,1.01),v*.013,pan,.23)
# Incoherent, non-linguistic vowel resonances, at the bridge and behind the gate.
for at,v in [(10.8,.011),(22.14,.0075)]:
    for j in range(13):
        p=u(117,178) if j%2 else u(185,260)
        pan=u(-.75,.75)
        start=at+u(.02,.58)
        while start<at+4.45:
            d=u(.139,.39)
            t=ts(d)
            ph=theta(p*u(.91,1.11)*(1+.072*wobble(t,9)+.009*wobble(t,43)))
            src=sin(ph)+.77*sin(2*ph)+.61*sin(3*ph)+.44*sin(4*ph)+.21*sin(5*ph)+.14*sin(6*ph)
            form=u(345,816)
            s=.16*src+shape(src,form*.84,form*1.22)+.61*shape(src,960,1570)
            tan=(start-at)/5
            a=env(t,.053,.08)*math.sin(pi*tan)**.63
            play(ambience,start,a*s,v*u(.3,1.05),pan,.48)
            start+=d+u(.011,.31)
meter('Air and water',ambience)
meter('Spot effects',foley)

# Wet returns: close timber reflections and a darker, diffuse tail.
def space(src):
    dest=zero()
    for k in (0,1):
        for j,ms in enumerate([17,30,49,76,115,179]):
            offset=int(ms*R/1000*u(.88,1.12))
            dest[k,offset:]+=src[(k+j)%2,:-offset]*([.27,.23,-.18,.19,-.11,.083][j])
        t=ts(2.61)
        gain=curve(t,0,0,.028,0,.095,1,.28,1,2.61,0)
        h=noise(t)*gain*exp(-t/.376)
        h*=.847/np.sqrt(np.sum(h*h))
        tail=signal.oaconvolve(.77*src[k]+.39*src[1-k],h)[:N]
        dest[k]=shape(dest[k],123,5500)+shape(tail,169,3580)
    return dest
def loudness(x):
    # K weighting for 48 kHz followed by 400 ms blocks with 75% overlap.
    eq=np.array([[1.53512485958697,-2.69169618940638,1.19839281085285,1,-1.69065929318241,.73248077421585],
                 [1,-2,1,1,-1.99004745483398,.99007225036621]])
    z=signal.sosfilt(eq,x,axis=-1)
    a=(z*z).reshape(2,-1,R//10).mean(axis=-1).sum(axis=0)
    a=np.convolve(a,np.ones(4)/4,'valid')
    a=a[a>1.17e-7]
    return -.691+10*math.log10(a[a>a.mean()*.1].mean())
wet=space(room)
meter('Space',wet)
mix=(strings*1.06+plucks*.92+flutes*1.06+drums*.96+ambience+foley+wet*.88)
for k in range(2): mix[k]=shape(mix[k],34,15100)
mix*=curve(T,0,0,.086,1,33.78,1,34.72,.79,35.43,.36,35.93,0,36,0)
meter('Dry + room',mix)
print('Raw LUFS',loudness(mix))
# Stereo linked gain reduction, slow musical dynamics preserved.
hop=96
energy=(mix**2).reshape(2,-1,hop).mean(axis=(0,2))
rms_slow=np.sqrt(ndimage.gaussian_filter1d(energy,86))
gain=(.085/(.085**4+rms_slow**4)**.25)**.46
def interp(g):
    return np.interp(T,(np.arange(len(g))+.5)*hop/R,g).astype('f')
mix*=interp(gain)
mix*=10**((-16.18-loudness(mix))/20)
# Catch short transients using a smoothed maximum with look-ahead.
peaks=np.abs(mix).reshape(2,-1,hop).max(axis=(0,2))
peakspan=ndimage.maximum_filter1d(peaks,21,origin=5)
trim=ndimage.gaussian_filter1d(np.minimum(1,.833/(peakspan+1e-7)),2.3)
mix*=interp(trim)
mix=np.clip(mix,-.839,.839)
print('LUFS',loudness(mix),'peak reduction dB',20*np.log10(trim.min()))
meter('Master',mix)
print("RMS by second",np.around(10*np.log10(1e-9+(mix*mix).reshape(2,-1,R).mean(axis=(0,2))),1))
dither=(rng.random(mix.shape,dtype='f')-rng.random(mix.shape,dtype='f'))
pcm=np.rint(mix*32767+dither).astype('<i2')
pcm[:,-2400:]=0
assert pcm.shape==(2,1728000)
wavfile.write(Path(__file__).with_suffix('.wav'),R,pcm.T)
print('Total CPU',time.process_time()-t0,flush=True)
