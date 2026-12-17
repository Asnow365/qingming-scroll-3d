"""两仪 / Twin Currents. 36 s, 48 kHz, original instrumental score and sound design.

Run python sisters/score.py from work/next. No input audio, MIDI or sample bank.
All the timing below is in picture seconds. Positive pan is camera right.
"""
import os
for key in ('OPENBLAS_NUM_THREADS','OMP_NUM_THREADS','MKL_NUM_THREADS','NUMEXPR_NUM_THREADS'):
    os.environ[key]='1'
import math
from pathlib import Path
import time
import numpy as np
from scipy import signal,ndimage
from scipy.io.wavfile import write

start=time.process_time()
OUT=Path('tests/rig/audio/score.wav')
OUT.parent.mkdir(exist_ok=True,parents=True)
R=48000
N=36*R
P=math.tau
T=np.arange(N,dtype='f')/R
gen=np.random.default_rng(27129)
un=gen.uniform
sin,exp=np.sin,np.exp
def hz(key):
    return 440*2**((float(key)-69)/12)
def ticks(d):
    return T[:max(3,round(d*R))]
def lerp(t,*xy):
    return np.interp(t,xy[::2],xy[1::2]).astype('f')
def phase(freq):
    return np.cumsum(freq,dtype='d').astype('f')*(P/R)
def e(t,a=.002,r=.03):
    return np.minimum(t/a,1)*np.minimum((t[-1]-t)/r,1)
def bell(t,a,d):
    return (1-exp(-t/a))*exp(-t/d)
def rms(x):
    return float(np.sqrt(np.mean(np.square(x),dtype='d')))
def ampdb(a):
    return round(math.log10(max(a,1.e-9))*20,1)
def unit(x):
    return x/(rms(x)+1.e-8)
def band(x,l,h,order=2):
    f=[l,h] if l and h else l or h
    typ='band' if l and h else ('high' if l else 'low')
    return signal.sosfilt(signal.butter(order,f,typ,fs=R,output='sos'),x).astype('f')
def wind(t,lo,hi):
    return unit(band(gen.standard_normal(len(t),dtype='f'),lo,hi))
def drift(t,rate):
    count=round(t[-1]*rate)+2
    return np.interp(t,np.arange(count)/rate,gen.uniform(-1,1,count)).astype('f')
def blank():
    return np.zeros((2,N),dtype='f')
bed,strings,horns,bamboo,pluck,drums,air,steel,room=[blank() for _ in range(9)]
def put(bus,s,x,g,pan=0,verb=.31,end=None):
    a=round(s*R);b=min(N,a+len(x))
    if b<=0 or a>=b:return
    if a<0:
        x=x[-a:];a=0
    tx=x[:b-a]*g
    if end is not None:
        pan=np.linspace(pan,end,len(tx),dtype='f')
    # A fraction of the head-shadow delay, with a fixed centre on impacts.
    for c,p in enumerate((1-pan,1+pan)):
        y=tx*np.sqrt(p*.5)
        bus[c,a:b]+=y
        if verb:room[c,a:b]+=y*verb

# A bandlimited table per player and pitch. Body modes are fixed in Hz while
# the lip, reed or bow exciter changes pitch, vibrato, dynamics and tension.
def table(kind,key,dark=False):
    f=hz(key)
    partial=np.arange(1,min(130,int(15000/f))+1)
    hzlist=f*partial
    def reson(centre,width):
        return np.exp(-.5*((hzlist-centre)/width)**2)
    if kind=='bow':
        char=(.42+1.53*reson(435,153)+.74*reson(965,250)+1.11*reson(2420,490)
              +.33*reson(3420,400))
        amp=char*partial**(-.93)*np.exp(-hzlist/6400)
    elif kind=='brass':
        char=(.59+1.32*reson(348,175)+1.9*reson(886,281)+.79*reson(1500,296))
        amp=char*partial**(-.69)*np.exp(-hzlist/2530)
    elif kind=='ah':
        char=.38+3.2*reson(720,99)+1.86*reson(1180,121)+.9*reson(2870,218)
        amp=char*partial**(-1.33)*np.exp(-hzlist/5900)
    elif kind=='oo':
        char=.25+2.2*reson(442,111)+1.8*reson(843,139)+1.3*reson(2530,288)
        amp=char*partial**(-1.39)*np.exp(-hzlist/3900)
    if dark:amp*=np.exp(-hzlist/1520)
    amp*=un(.88,1.12,len(amp))
    spec=np.zeros(1025,dtype='complex128')
    spec[partial]=amp*np.exp(1j*un(0,P,len(amp)))
    return unit(np.fft.irfft(spec).astype('f'))

def playtable(tab,theta):
    idx=theta*(2048/P)
    k=np.floor(idx).astype('i')
    w=idx-k.astype('f')
    a=tab[k&2047]
    return a+(tab[(k+1)&2047]-a)*w

def ens(kind,s,key,d,g,pan=0,arch=0,players=4,short=False,dark=False,bend=0):
    # The same melodic line uses different bow changes within a desk.
    f=hz(key)
    choral=kind in ('oo','ah')
    bus=horns if kind=='brass' else bed if choral else strings
    rel=(.073 if short else .32 if choral else .177)
    atk=min(d*.33,.021 if short else .27 if choral else .119)
    rhythm=.005 if short else .021
    t=ticks(d+rel)
    for i in range(players):
        delta=(i-(players-1)*.5)/players
        vib=(.0022 if choral else .0013 if kind=='brass' else .0039)
        vib*=un(.72,1.22)
        inn=.004*(1 if short else .75)*delta+.0006*un(-1,1)
        rate=f*(1+inn+.0012*drift(t,11)+vib*sin(P*t*un(4.19,5.9)+un(0,P))
                -.008*exp(-t/.037)+bend*exp(-t/.071))
        a=atk*un(.74,1.28)
        theta=phase(rate)
        y=playtable(table(kind,key,dark),theta)
        y*=e(t,a,rel)*(.941+.064*drift(t,4.3))
        if short:
            y*=.28+.83*exp(-t/(d*.65))
        else:
            y*=lerp(t,0,.81,d*.21,1,d*.71,1-.31*arch,d,1-.48*arch)
        if i==0 and kind=='bow':
            y+=wind(t,944,4760)*bell(t,.009,atk*.77)*(.16 if short else .095)
        put(bus,s+un(-rhythm,rhythm),y,g/np.sqrt(players),np.clip(pan+delta*.87,-.96,.96),
            .28 if short else .69 if choral else .485)

def tone(s,key,d,g,pan=0,verb=.32,dive=0):
    t=ticks(d+.2)
    p=phase(hz(key)*(1+dive*exp(-t/.094)))
    x=(sin(p)+.153*sin(2*p)+.103*sin(3*p))*e(t,.055,.19)
    put(bed,s,x,g,pan,verb)

def xiao(s,key,d,g,pan=.23,grace=0,bright=False):
    # Slurred entrance and an expanding fingering vibrato, with air-column noise.
    f=hz(key);t=ticks(d+.1)
    rate=un(4.9,5.36)
    airp=lerp(t,0,.6,.069,.89,d*.65,1,d,.77)
    freq=f*(1-.022*exp(-t/.022)+.0032*drift(t,24)
            +.008*airp*sin(P*rate*t+un(-.95,.95))*np.minimum(t/.27,1)
            +grace*(1-np.minimum(1,t/.109))**1.48-.011*np.maximum(t-d,0)/.1)
    ph=phase(freq)
    reed=.64 if bright else .34
    # A little broadband bamboo membrane buzz, shaped around its upper partials.
    x=(sin(ph)+reed*.59*sin(2*ph+.62)+reed*.31*sin(3*ph-.74)
        +.087*sin(4*ph+.33)+.032*sin(5*ph))
    noise=.071*wind(t,f*.85,f*1.67)+.037*wind(t,1100,7800)
    x=x*airp*(1+.034*drift(t,26))+noise*(.65+1.84*exp(-t/.043))
    put(bamboo,s,x*e(t,.023,.096),g,pan,.67)

def qin(s,key,g,pan=-.37,d=1.27,bend=0,soft=False):
    # Dispersive plucked string, bridge and fingertip noise, brighter on the
    # harder strokes. Damping times shorten progressively down the harmonic row.
    f=hz(key);t=ticks(d)
    delta=un(.102,.229)
    bending=lerp(t,0,0,d*.15,0,d*.33,1,d*.45,.85,d*.74,.94,d,.5)
    rate=1+.009*exp(-t/.037)+bending*(bend+.0017*sin(t*P*5.04))
    theta=phase(rate*f)
    y=np.zeros_like(t)
    for h in range(1,min(16,int(13000/f))):
        body=.91+.19*math.sin(.0041*f*h)
        a=math.sin(math.pi*delta*h)*h**(-1.23 if soft else -.99)
        k=h*(1+.000065*h*h)
        x=sin(k*theta+un(-.19,.19))+.37*sin(k*1.0019*theta)
        y+=x*body*a*exp(-t*(2.7+h**1.33*.99)/max(.73,d))
    y+=wind(t,1240,5980)*.073*exp(-t/.018)
    y+=.091*sin(P*228*t)*exp(-t/.027)
    put(pluck,s,y*e(t,.0018,.09),g,pan,.46 if soft else .336)

def harp(s,notes,span,g,l=-.47,r=.47):
    for i,n in enumerate(notes):
        a=i/(len(notes)-1)
        qin(s+span*(1-(1-a)**1.21),n,g*un(.66,1),l+(r-l)*a,.87,soft=True)

def glass(s,key,g,pan=.39,d=1.84):
    t=ticks(d);f=hz(key);tone=np.zeros_like(t)
    for j,k in enumerate([1,2.007,2.617,4.073,5.613]):
        tone+=sin(P*f*k*t+un(0,6))*(1/(1+j)**1.31)*bell(t,.0023,d/(4.1+2.28*j))
    put(pluck,s,tone*e(t,.003,.18),g,pan,.81)

# Drum skins are nonlinear. Pitch drops with the releasing tension, but the
# shell modes and short wooden click at the head of the stroke stay in place.
def dagu(s,g=1,f=61,pan=0,low=False):
    f*=un(.966,1.027)
    t=ticks(1.57 if low else .93)
    v=phase(f*(1+.46*exp(-t/.034)+.174*exp(-t/.166)+.012*drift(t,41)))
    x=np.zeros_like(t)
    for n,k in enumerate([1,1.56,2.12,2.34,2.87,3.37,3.83,4.57,5.51]):
        a=[1,.62,.38,.35,.24,.26,.2,.16,.17][n]
        x+=a*sin(v*k+un(-.41,.41))*bell(t,.003,(.38 if low else .194)/(1+n*.42))
    x+=wind(t,107,490)*bell(t,.002,.067)*.43
    x+=wind(t,600,4730)*bell(t,.001,.024)*.25
    x+=wind(t,1330,9300)*bell(t,.0004,.004)*.13
    x+=.34*sin(P*533*t)*bell(t,.00085,.0105)
    put(drums,s,np.tanh(.87*x)*e(t,.00086,.12),g,pan,.45)

def rim(s,g,pan,high=False):
    t=ticks(.33)
    k=un(.965,1.038)*(1.21 if high else 1.)
    y=(.92*sin(P*k*632*t)+.47*sin(P*k*1563*t)+.46*sin(P*k*2377*t))*bell(t,.00093,.027)
    y+=wind(t,1720,9250)*bell(t,.00084,.013)*.76
    y+=wind(t,411,1760)*bell(t,.002,.048)*.42
    put(drums,s,y*e(t,.0006,.043),g,pan,.46)

def gong(s,g,f=172,pan=-.27,reverse=False):
    t=ticks(2.86)
    y=np.zeros_like(t)
    for j,rat in enumerate([1,1.33,1.844,2.04,2.474,3.22,3.698,4.53,5.17,6.49,7.249,9.92,11,13.1,18.86]):
        k=f*rat*un(.993,1.004)
        sweep=phase(k*(1-.042*exp(-t/.202)+.003*drift(t,16)))
        side=(.69+.31*sin(P*un(2.1,8.4)*t+un(0,P)))
        y+=side*sin(sweep+un(0,P))*bell(t,.033,.923/(1+j*.091))/(1+.24*j)
    y+=wind(t,2220,12300)*bell(t,.018,.322)*.32
    y+=wind(t,432,2340)*bell(t,.038,.447)*.25
    y*=e(t,.004,.58)
    put(drums,s-len(y)/R if reverse else s,y[::-1] if reverse else y,g,pan,.55)

def rush(end,d,g,pan,lo=99,reverse=False,bright=1):
    # An approaching strike whistles above the lower air displacement.
    t=ticks(d)
    m=(.66 if not reverse else .38)*d
    u=t/d
    proximity=exp(-((t-m)/(d*.155))**2)
    main=exp(-np.abs((t-m)/(d*.235))**1.77)
    whistle=phase(lo*(2.69-1.48*u)+131*proximity)
    x=.63*wind(t,lo,lo*3)+.49*wind(t,lo*3,2590)+.25*sin(whistle)
    x+=wind(t,2470,10970)*(.24*bright*proximity+.027)
    put(steel,end-m,x*main*e(t,d*.12,d*.14),g,pan,.3,-pan)

def crash(s,g,pan=.1,blade=0):
    t=ticks(2.3)
    base=[778,889,653,989][blade%4]
    x=np.zeros_like(t)
    # Near-coincident pairs give the blade a beating, slowly decaying ring.
    for j,rat in enumerate([1,1.556,2.129,2.761,3.529,4.414,5.386,6.19,7.58,9.19]):
        k=base*rat
        a=[.48,.49,.42,.28,.19,.21,.15,.12,.074,.066][j]
        x+=(sin(P*k*t)+.54*sin(P*(k+un(3,11))*t))*bell(t,.001,.428/(1+j*.39))*a
    x+=.9*wind(t,1530,10220)*bell(t,.0007,.025)
    x+=.47*wind(t,460,4200)*bell(t,.0004,.044)
    x+=1.07*sin(P*base*.49*t)*bell(t,.0006,.032)
    put(steel,s,x*e(t,.00042,.22),g,pan,.62)
    # Smaller ricochet ticks depart the centre in both directions.
    for j in range(6):
        q=ticks(.16);f=un(1800,5700)
        dust=bell(q,.00045,.019)*(sin(P*f*q)+.52*wind(q,3440,9630))
        put(steel,s+un(.023,.21),dust,g*un(.042,.12),un(-.78,.78),.46)

def draw(s,g,pan):
    # Bronze mouthpiece, bright edge on the final third, then the open note.
    t=ticks(.49)
    pull=lerp(t,0,0,.028,.9,.15,.55,.39,1,.414,.13,.49,0)
    angle=phase(1570+1620*t+119*drift(t,80))
    x=(wind(t,2400,8500)*.58+wind(t,600,1320)*.42+sin(angle)*.31)
    put(steel,s-.401,x*pull*e(t,.007,.054),g,pan,.39,-pan*.6)
    rim(s-.402,g*.67,pan,True)
    rim(s-.374,g*.47,pan)

def swell(t0,t1,g,pan=.38):
    t=ticks(t1-t0)
    k=t/t[-1]
    a=lerp(k,0,.01,.62,.46,.935,1,1,0)
    x=wind(t,150,725)*.38+wind(t,650,6600)*.277
    v=phase(127*(2**(k*2.87)))
    for n in range(4):
        x+=.21*sin(v*(2**n)+n)*np.sin(math.pi*(k*.64+n*.13))**2
    put(air,t0,x*a*e(t,.21,.045),g,pan,.51,-pan)

def birds(s,pan,scale=1):
    for a,f1,f2,d in [(0,2130,2850,.12),(.157,2870,1950,.106),(.36,2170,2130,.15)]:
        t=ticks(d);u=t/t[-1]
        w=phase(scale*(f1+u*(f2-f1)+215*sin(u*math.pi)+35*sin(t*P*32)))
        put(air,s+a,(sin(w)+.145*sin(w*2))*sin(u*math.pi)**2,.044*un(.7,1.1),pan,.84)

def atmospheres():
    for k in (1,-1):
        # Wet bow wash gives way to high-altitude wind as the river recedes.
        t=ticks(12)
        water=wind(t,312,1550)*.62+wind(t,1332,6530)*.28
        waves=lerp(t,0,.5,.44,.94,1.21,.76,1.65,1,2.2,.58,3.41,.79,4.6,.26,8,.2,12,0)
        put(air,0,water*waves*(.8+.21*drift(t,13)),.062,k*.84,.1)
        for i in range(83):
            a=ticks(un(.041,.19));v=phase(un(746,2460)*(1+.63*(a/a[-1])))
            put(air,un(.13,3.09),sin(v)*bell(a,.001,.014)*e(a,.001,.013),un(.006,.029),k*un(.07,1),.14)
        t=ticks(34.75)
        m=lerp(t,0,.62,4,.53,9,.48,13,.68,16,1.2,21,.63,25,.89,28,.26,30,1,33,.92,34.75,0)
        breeze=wind(t,95,411)*.62+wind(t,553,1630)*.27+wind(t,1410,7090)*.18
        put(air,0,breeze*m*(.88+.33*drift(t,3)),.042,.87*k,.164)
    birds(.407,-.71);birds(2.46,.67,1.16)
    # Cloth, taps on timber, airborne silk and a final paired scabbard click.
    for a in (4.177,4.443,8.238,12.27,12.57,12.806,13.06,13.295,20.23,20.47,30.21):
        t=ticks(.186)
        q=wind(t,69,238)*bell(t,.002,.042)+.4*wind(t,490,3970)*bell(t,.001,.017)
        put(steel,a,q*e(t,.00076,.033),.15,un(-.35,.35),.38)
    for j,a in enumerate((3.96,4.78,6.83,7.93,8.78,10.41,11.85,13.47,15.38,17.78,
                          19.83,20.49,21.86,23.57,24.25,25.41,26.49,28.87,30.49,31.48)):
        rush(a,un(.29,.81),un(.088,.167),(-1)**j*.63,un(130,266),bright=.47)
    for j,a in enumerate((5.6,9.5,14.65,18.75,21.32,22.62,24.8,28.2)):
        g=[.36,.371,.393,.278,.741,.388,.474,.704][j]
        pan=.69*(-1)**j
        if j<2:draw(a,.151,pan)
        rush(a-.057,[.68,.64,.82,.93,.62,.58,.81,1.34][j],g*.94,pan,93 if j<6 else 73)
        if j==5:
            # The return thrust only catches a leaf. Cut a hole in the orchestra.
            rush(a+.024,.29,.43,.86,341,False,1.4)
            continue
        crash(a,g*.749,pan*.28,j)
        if j in (2,4,6,7):
            tone(a,26,.61,g*.86,dive=1.12)
            dagu(a+.005,g*1.41,55,low=True)
            rush(a+.145,.74,g*.48,-pan*.76,65,True)
        if j>=4:
            crash(a+.023,g*.28,-pan*.49,j+1)
    for a,b,v in [(3.,3.99,.117),(6.89,7.99,.149),(10.72,12.,.221),(12.94,14.68,.25),
                  (17.29,18.76,.203),(19.23,20.02,.28),(23.29,24.83,.24),(25.88,28.14,.51)]:
        swell(a,b,v)
    # Twin beams split and die away to the sides. The two ringing notes are D/A.
    for k in (-1,1):
        t=ticks(2.7)
        blast=wind(t,74,325)*.58+wind(t,330,1080)*.37+wind(t,2000,6500)*.094
        put(steel,28.174,blast*bell(t,.093,.53)*e(t,.021,.51),.44,.07*k,.445,.86*k)
        for i in range(9):
            glass(28.24+un(.01,1.5),[86,93,98,100,105][i%5],.042,k*un(.2,.94),1.28)
    # The leading edge meets the river before the spray spreads into stereo.
    for side in (-1,1):
        t=ticks(1.14)
        sprays=.63*wind(t,116,780)+.37*wind(t,740,2850)+.3*wind(t,2900,11500)
        put(air,28.966,sprays*bell(t,.041,.42)*e(t,.026,.322),.39,.05*side,.2,.91*side)
        for j in range(56):
            a=ticks(un(.028,.12));v=phase(un(630,3420)*(1+.66*(a/a[-1])))
            put(air,29.046+un(0,.9),sin(v)*bell(a,.001,.014)*e(a,.001,.013),un(.013,.041),side*un(.17,.99),.12)
    for hit,pan in [(18.23,-.42),(18.32,.38)]:
        t=ticks(.187)
        shell=(sin(2*math.pi*531*t)+.54*sin(2*math.pi*957*t)+.47*wind(t,770,3910))*bell(t,.0008,.033)
        put(air,hit,shell*e(t,.001,.04),.176,pan,.24)
    # Load-bearing steps and the folds passing the ear in opposite rotations.
    for beat,where,weight in [(5.52,-.29,.21),(6.29,.09,.27),(9.43,.24,.19),(10.43,.28,.23)]:
        t=ticks(.21)
        landing=.82*sin(phase(146-62*t/.21))*bell(t,.003,.055)
        landing+=wind(t,265,1550)*bell(t,.002,.041)*.51
        put(air,beat,landing*e(t,.002,.027),weight,where,.26)
    for tm,side,length in [(7.06,.6,.59),(10.91,-.7,.61),(23.61,-.57,.76),(25.17,.65,.47)]:
        t=ticks(length)
        silk=wind(t,210,1090)*.57+wind(t,1450,5490)*.38
        pulses=exp(-((t/length-.34)/.107)**2)+.68*exp(-((t/length-.72)/.1)**2)
        put(air,tm-.5*length,silk*pulses*e(t,.015,.03),.21,side,.2,-side)
    rim(30.83,.195,-.21);rim(30.854,.18,.16)
    glass(30.88,81,.091,.12)

# Conductor track. D, F, G, A, C form the two sisters' call. Open fifths
# widen to six desks for the last pass. Tension settles onto D with an added 9.
def archer(s,d,notes,g,choir=0,brass=0,back=False):
    root,fifth,third,fourth,floor=notes
    tone(s,root-12 if root>=37 else root,d,.93*g,verb=.12)
    parts=[(root, .58, .175),(fifth,.42,.42),(third,.369,-.33),
           (fourth,.383,-.59),(floor,.31,.21)]
    for i,(k,v,p) in enumerate(parts):
        ens('bow',s+un(-.028,.03),k,d-.013,g*v,p,.25,3,dark=back)
        if choir and i in (2,3,4):
            ens('oo' if back else 'ah',s+.053,k+(12 if k<57 else 0),d,g*choir*.45,p,.164,4)
        if brass and i in (0,1,2):
            ens('brass',s-.019,k+(12 if i<2 else 0),d*.967,g*brass*(.61 if i==0 else .41),
                -.183+i*.19,.57,3,dark=back)

def cantus(notes,g,heroic=False):
    for s,k,d in notes:
        # The high line begins a breath before its lower doubling.
        ens('bow',s-.042,k,d,g*.731,-.35,.25,5,bend=-.014)
        if heroic:
            ens('brass',s-.023,k-12,d*.953,g*.733,.098,.46,4)
            if d>.59:
                ens('bow',s,k-12,d,g*.46,.393,.31,3,dark=True)
                ens('ah',s+.018,k,d*.97,g*.285,.28,.43,3)
        else:
            ens('oo',s,k,d,g*.45,.36,.28,4)

def ost(s,notes,g,fast=False):
    pattern=(0,1,2,1,0,2,1,0) if not fast else (0,1,2,3,1,2,0,2,1,2,3,2,0,1,2,3)
    for i,degree in enumerate(pattern):
        v=(1,.47,.68,.48,.91,.64,.57,.79)[i%8]
        at=s+(i*(.125 if fast else .25))+un(-.005,.005)
        k=notes[degree]
        ens('bow',at,k,.133 if fast else .19,g*v,-.35 if i%2==1 else .37,
            players=3,short=True,dark=i%2==1)
        if not fast or i%3==0:
            qin(at+.008,k+12,g*v*1.39,un(-.44,-.18),.336,soft=i%2==1)

def pipa(s,key,d,g,pan):
    u=0
    while u<d:
        v=g*(.49+.51*(u/d)**.87)
        qin(s+u,key+un(-.036,.036),v,pan,.281)
        u+=un(.055,.079)

def cadence(s,g,half=False):
    for j,(at,f,level) in enumerate([(0,58,1),(.377,96,.35),(.75,76,.619),(1.008,63,.786),
                                    (1.25,92,.34),(1.51,78,.554),(1.75,97,.416),(1.883,118,.281)]):
        if half and j%2:continue
        dagu(s+at+un(-.009,.009),g*level,f,(-1)**j*un(.05,.39),low=(j==0))
        if not half and j in (1,2,4,5,7):
            rim(s+at-.008,g*level*.424,.36 if j%2 else -.41,j%2)
    if not half:
        for i in range(8):
            rim(s+i*.25+.123+un(-.007,.008),g*un(.061,.117),-.57,i%2)

def score():
    D=(38,45,53,57,64)
    Dopen=(38,45,50,57,64)
    B=(34,41,50,57,65)
    C=(36,43,52,55,62)
    G=(31,43,50,58,65)
    F=(41,48,57,60,67)
    A=(33,40,49,57,64)
    # Morning water. The first four notes of the flute reappear in the horns.
    archer(-.045,2.,Dopen,.148,.43,back=True)
    archer(1.97,1.99,C,.142,.41,back=True)
    glass(.103,86,.166,-.33,2.47)
    for s,k,g in [(.11,50,.358),(.257,57,.24),(.41,62,.311),(.84,69,.233),
                  (1.516,65,.192),(2.007,48,.318),(2.4,55,.278),(2.721,62,.195),(3.,67,.24)]:
        qin(s,k,g,-.329,1.61,.025 if k==65 else .0,True)
    for s,k,d,b in [(.83,74,.59,-.109),(1.51,69,.308,.023),(1.88,72,.326,-.07),
                    (2.25,74,.648,-.089),(3.018,79,.612,-.092)]:
        xiao(s,k,d,.165,.241,b)
    harp(3.406,[50,53,57,60,62,65,69,72,74,77],.561,.154)
    # 04.00 Qing. Clipped lower strings and the solo bamboo membrane flute.
    archer(3.98,1.975,D,.191,.39,back=True)
    archer(5.995,1.977,B,.214,.52,back=True)
    dagu(4,.413,54,low=True);dagu(5.006,.217,84,.29);dagu(5.59,.403,69)
    dagu(5.987,.4,58);dagu(6.761,.316,72,-.14);dagu(7.52,.38,88,.19)
    qin(4,38,.498,-.41,1.885);qin(4.232,57,.33);qin(4.735,62,.372)
    qin(5.01,65,.353,d=1.34,bend=.078);pipa(5.21,69,.341,.193,-.456)
    qin(5.598,74,.39);glass(5.608,86,.119)
    qin(6.,46,.404);qin(6.25,53,.345);qin(6.53,58,.314);qin(7.013,65,.311)
    qin(7.36,69,.264,d=.709,bend=.062)
    for s,k,d,b in [(4.12,74,.563,-.083),(4.774,69,.178,.026),(4.984,72,.254,-.031),
                    (5.292,74,.244,-.074),(5.69,77,.568,-.102),(6.36,74,.818,.037),
                    (7.242,72,.269,-.078),(7.523,69,.368,.019)]:
        xiao(s,k,d,.216,.2,b,True)
    # 08.00 Bai answers, a rising figure sung without words over G minor.
    archer(7.963,2.014,G,.197,.72,back=True)
    archer(9.964,2.01,C,.232,.77,.43,back=True)
    cantus([(8,65,.64),(8.72,67,.32),(9.08,69,.373),(9.50,74,.91),
            (10.48,72,.416),(10.992,67,.373),(11.421,69,.51)],.154)
    for s,k in [(8,43),(8.21,50),(8.51,58),(8.998,62),(9.48,74),
                (10,48),(10.26,55),(10.52,60),(10.735,64),(11,67),(11.25,72)]:
        qin(s,k,.329,.38,1.14,.012)
    glass(9.53,93,.109,-.27);glass(9.78,86,.076,-.41)
    harp(11.42,[57,60,62,65,69,72,74,77,79,81],.58,.247,.48,-.38)
    cadence(8,.388,True);cadence(10,.494,True)
    gong(12,.212,171,.26,True)
    # 12.00 Two-step across the eaves. The rim sticks keep the half-beats.
    archer(11.983,1.955,D,.25,.24,.53)
    archer(13.975,1.968,B,.236,.29,.49)
    gong(12,.213,146,.13)
    ost(12,[50,57,62],.152);ost(14,[46,53,62],.151)
    cadence(12,.686);cadence(14,.612)
    cantus([(12,74,.659),(12.754,69,.367),(13.237,72,.373),(13.721,74,.479),
            (14.299,77,.882),(15.22,74,.643)],.166,True)
    pipa(13.586,69,.76,.127,.514);pipa(14.798,74,.612,.164,.477)
    # 16.00 The sun disappears. Cut the pulse to a heartbeat, sit on the
    # suspended fifth and leave room for the night air and first clash.
    archer(15.98,1.93,(38,45,52,57,62),.158,.941,back=True)
    tone(16,26,1.677,.191,dive=.64)
    gong(16,.135,154,.283)
    dagu(16,.534,52,low=True);dagu(16.257,.292,75,.13)
    dagu(17.297,.321,50,low=True);dagu(17.548,.177,72,.133)
    archer(17.963,1.97,(33,40,50,57,64),.193,.51,.58,back=True)
    for s,k,v in [(16.119,86,.126),(16.423,81,.113),(17.18,84,.103),(18.017,88,.125)]:
        glass(s,k,v,d=1.69)
    xiao(16.58,69,.749,.163,-.251,-.067)
    xiao(17.4,72,.317,.173,-.206,.036)
    xiao(17.806,74,.731,.17,-.152,-.084)
    qin(18.754,45,.396);qin(19.016,52,.32);qin(19.143,57,.351)
    harp(19.384,[57,62,65,69,72,74,77,81,86],.604,.279)
    for i in range(7):
        dagu(19.119+.125*i,.193+.062*i,83+22*(i%2),(-1)**i*.437)
    # 20.00 Moonlit duet. Triplet anticipations sit against a sixteen-note
    # ostinato. Harmonic rhythm doubles just before the blades turn together.
    for j,(chord,notes) in enumerate([(D,[50,57,62,65]),(B,[46,53,58,62]),(F,[41,53,57,60])]):
        s=20+j*2
        archer(s-.024,1.94 if j<2 else .976,chord,.246,.343,.62)
        cadence(s,.739)
        ost(s,notes,.141,True)
    archer(24.977,.974,C,.262,.356,.791)
    gong(20,.226,147,.114);gong(24.81,.173,174,-.38)
    cantus([(20,74,.666),(20.717,69,.293),(21.096,72,.38),(21.57,74,.356),
            (22.,77,.755),(22.82,74,.393),(23.301,77,.621),(24,81,.752),
            (24.79,79,.608),(25.51,76,.474)],.201,True)
    pipa(21.45,69,.504,.136,.47);pipa(23.21,74,.685,.137,.58)
    harp(24.33,[77,74,72,69,67,65,60,57,55],.556,.231)
    # 26.00 Draw the air out, then let the full note resolve on the beam.
    archer(25.977,1.896,A,.248,.679,.826)
    cantus([(26,76,.56),(26.607,79,.328),(27.,81,.761)],.19,True)
    pipa(26.077,69,.698,.17,-.46);pipa(26.823,73,.855,.185,.54)
    for i in range(12):
        u=i/12;dagu(25.999+1.834*(1-(1-u)**1.53),.216+.386*u,
                     (73,93,87)[i%3],.423*(-1)**i)
    gong(28.169,.283,158,-.27,True)
    harp(27.202,[45,52,57,61,64,69,73,76,81,88],.595,.259)
    # 28.20 The sisters turn together. The first call is now in octaves,
    # then a delayed plucked response, the river wind and a single bell.
    archer(28.188,1.795,D,.298,.909,.98)
    archer(29.961,1.045,B,.269,.803,.731)
    archer(30.955,1.006,C,.247,.709,.73)
    archer(31.979,2.27,Dopen,.215,.874,.593,back=True)
    gong(28.2,.32,145,.29)
    tone(28.2,26,1.693,.207)
    cadence(28.2,.55,True)
    dagu(30,.55,69,low=True);dagu(30.779,.47,93,.29)
    dagu(31,.597,61,-.06,True);dagu(31.496,.376,82,-.28)
    dagu(32,.628,57,.02,True);gong(32,.16,146,.023)
    cantus([(28.2,86,.797),(29.101,81,.396),(29.554,84,.364),
            (30,86,.831),(31,79,.829),(31.98,81,1.72)],.201,True)
    for s,k in [(30,58),(30.259,62),(30.539,65),(30.751,69),(31.009,60),
                (31.231,67),(31.525,72),(31.735,76)]:
        qin(s,k,.304,-.379,1.294,soft=True)
    xiao(31.98,74,1.083,.191,.25,-.092)
    harp(32.34,[50,57,62,69,74,81],.933,.194)
    glass(33.38,86,.127,-.23,2.27)
    qin(34.,50,.41,-.081,1.929,soft=True)
    qin(34.056,57,.292,.148,1.776,soft=True)
    glass(34.088,81,.094,.34,1.78)

def hall():
    # A short wood reflection cluster followed by a wider, darker late field.
    # Coherent bass stays in the dry centre. A longer high gallery tail
    # answers the plucked notes after the drums have stopped.
    fx=blank()
    for c in (0,1):
        for j,dt in enumerate((.021,.031,.047,.062,.083,.131)):
            k=round(dt*R*un(.91,1.1))
            gain=(.287,.234,-.208,.188,.137,-.117)[j]
            fx[c,k:]+=room[(c+j)%2,:-k]*gain
        t=ticks(3.27);src=.83*room[c]+.34*room[1-c]
        ir=gen.standard_normal(len(t),dtype='f')*lerp(t,0,0,.039,0,.111,1,3.27,.34)
        tail=ir*exp(-t/.455)
        tail/=np.sqrt(np.sum(tail**2))
        wet=signal.oaconvolve(src,tail)[:N]
        fx[c]=band(fx[c],120,6930)+band(wet,152,4560)*.93
    return fx

def meter(y):
    # ITU-R BS.1770 K weighting at 48 kHz, 400 ms block gate.
    w=np.array([[1.53512485958697,-2.69169618940638,1.19839281085285,1,-1.69065929318241,.73248077421585],
                [1,-2,1,1,-1.99004745483398,.99007225036621]])
    energy=np.zeros(360)
    for x in y:
        z=signal.sosfilt(w,x)
        energy+=(z*z).reshape(-1,R//10).mean(axis=1)
    levels=np.convolve(energy,[.25]*4,'valid')
    levels=levels[levels>1.173e-7]
    return -.691+10*math.log10(levels[levels>levels.mean()*.1].mean())

def stats(name,y):
    print(f'{name:10s} {meter(y):6.1f} LUFS  {ampdb(rms(y)):6.1f} rms  {ampdb(np.max(np.abs(y))):6.1f} peak',flush=True)

def master():
    rest=lerp(T,0,1,22.28,1,22.47,.27,22.75,.17,23.09,1,25.95,1,26.43,.68,27.2,.83,27.54,1)
    for bus in (pluck,bamboo,strings,horns,bed,drums):bus*=rest
    mix=blank()
    for name,x,g in [('Silk',pluck,1.),('Bamboo',bamboo,1.135),('Strings',strings,1.),
                     ('Brass',horns,.98),('Low/voices',bed,1.),('Drums',drums,1.),
                     ('Foley',air,1.),('Swords',steel,1.),('Hall',hall(),.782)]:
        stats(name,x*g)
        mix+=x*g
    # Separate the flute and voices from the low strings. Open the image
    # above the bass range so drum fundamentals remain mono-compatible.
    side=.147*band(mix[0]-mix[1],184,9500)
    mix[0]+=side
    mix[1]-=side
    for ch in range(2):
        dry=mix[ch]
        lowmid=band(dry,198,988,1)
        sheen=band(dry,2400,13900,1)
        mix[ch]=band(dry-.319*lowmid+.248*sheen,32,16500)
    mix*=lerp(T,0,0,.082,1,27.81,1,27.957,.588,28.145,.52,28.193,1,34.53,1,35.43,.344,35.93,0)
    # Slow linked compression maintains the distance between score and foley.
    hop=96
    def stream(envelope):
        x=(np.arange(len(envelope))+.5)*hop/R
        return np.interp(T,x,envelope).astype('f')
    p=(mix*mix).reshape(2,-1,hop).mean(axis=(0,2))
    lev=np.sqrt(ndimage.gaussian_filter1d(p,78))
    mix*=stream((1+(lev/.132)**4)**(-.119))
    # Picture rides: two quiet overviews and a short held breath before
    # the simultaneous strike. Keep a little of the river at the very end.
    mix*=lerp(T,0,.604,2.8,.637,4,.85,7.5,.914,9,.784,11.7,.913,12,1,
              15.6,1,16.32,.645,17.9,.62,18.72,.917,20,1,24.8,1.034,
              26.03,.923,27.79,.971,28.09,.67,28.196,1.105,29.8,1.073,
              31.9,.989,33,.873,34.01,.75,35.93,.69)
    mix*=10**((-15.65-meter(mix))/20)
    # Stereo gain follows the loudest sample in a 26 ms window. True peak
    # and loudness are measured again on the final PCM file with ffmpeg.
    pk=np.abs(mix).reshape(2,-1,hop).max(axis=(0,2))
    look=ndimage.maximum_filter1d(pk,15)
    limiter=ndimage.gaussian_filter1d(np.minimum(1,.809/(look+1.e-7)),2.09)
    mix*=stream(limiter)
    print('Limiter: minimum',ampdb(limiter.min()),'dB, active',round(100*(limiter<.992).mean(),2),'%')
    stats('Master',mix)
    print('L/R correlation',round(float(np.corrcoef(mix)[0,1]),3))
    print('RMS dB by second',np.round(10*np.log10((mix**2).reshape(2,36,R).mean(axis=(0,2))),1))
    assert mix.shape==(2,1728000) and np.isfinite(mix).all() and np.max(np.abs(mix))<.89
    dither=gen.random(mix.shape,dtype='f')-gen.random(mix.shape,dtype='f')
    out=np.rint(32767*mix+dither).astype('<i2')
    out[:,-2400:]=0
    tmp=OUT.with_suffix('.part')
    write(tmp,R,out.T)
    tmp.replace(OUT)
    print(OUT, 'CPU seconds',round(time.process_time()-start,2),flush=True)

if __name__=='__main__':
    score()
    atmospheres()
    master()
