"""A city wakes. Thirty seconds at 48 kHz. Run from work/next."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'sisters'))
import score as s
import numpy as np
from scipy.ndimage import maximum_filter1d, gaussian_filter1d
from scipy.io.wavfile import write

def river():
    t=s.ticks(30)
    level=s.lerp(t,0,.58,3,.74,4,1,7,.8,7.6,.37,10,.56,12,.84,15,1.04,16.5,.21,17,.09,20,0,24,.05,24.8,1.03,27,.78,30,.71)
    for pan in (-.83,.83):
        water=.52*s.wind(t,256,1120)+.28*s.wind(t,1140,4580)+.12*s.wind(t,3780,7560)
        s.put(s.air,0,level*water*(1+.265*s.drift(t,3.2)+.11*s.drift(t,13)),.041,pan,.12)
        for start in (.3,2.16,3.49,5.15,6.66,10.8,12.46,13.94,15.07,24.5,26.9,28.14):
            w=s.ticks(1.11)
            wash=(s.wind(w,451,2650)+.24*s.wind(w,2805,6330))*s.bell(w,.072,.31)*s.e(w,.028,.35)
            s.put(s.air,start,wash,.043,pan,.16)
            for i in range(15):
                w=s.ticks(.143)
                freq=s.un(625,1850)*(1+s.un(.4,1.04)*w/w[-1])
                drop=s.sin(s.phase(freq))*s.bell(w,.001,.013)*s.e(w,.001,.035)
                s.put(s.air,start+s.un(.11,.94),drop,s.un(.006,.031),pan*s.un(.32,1),.24)
        breeze=.6*s.wind(t,110,452)+.28*s.wind(t,580,1320)+.14*s.wind(t,3010,6505)
        s.put(s.air,0,breeze*(1+.43*s.drift(t,2.1)),.018,pan,.24)
    for a,b,p in [(.38,-.57,1.01),(1.66,.48,1.26),(2.53,-.44,.95),(4.69,.65,.79),(10.21,.51,.89),(16.98,-.64,1.11)]:
        s.birds(a,b,p)
    # A cart on planks, distant footfalls and the creak of the spar.
    for a,b,n in [(.71,.36,5),(7.38,.31,9),(16.79,.367,8),(20.76,.24,9)]:
        for j in range(n):
            w=s.ticks(.113)
            tap=(.7*s.wind(w,190,499)+.26*s.wind(w,820,3410))*s.bell(w,.0015,.023)*s.e(w)
            s.put(s.air,a+j*b+s.un(0,.031),tap,.067 if j%2==0 else .049,1.34*j/n-.71,.36)
    for a,f,d in [(5.08,280,.5),(11.43,153,.79),(14.69,190,.66)]:
        w=s.ticks(d)
        p=s.phase(f*(1+.15*s.drift(w,21)+.09*np.sin(np.pi*w/d)))
        s.put(s.air,a,(s.sin(p)+.46*s.sin(p*2.013)+.21*s.wind(w,310,1900))*np.sin(np.pi*w/d)**2,.023,-.46,.21,.08)
    for j in range(18):
        w=s.ticks(.154)
        calls=s.sin(s.phase(3900+127*s.drift(w,44)))*s.sin(2*np.pi*w*18)**4*np.sin(w*np.pi/w[-1])**2
        s.put(s.air,s.un(24.84,29.51),calls,s.un(.005,.015),s.un(-.94,.93),.48)

def music():
    D=(38,45,50,57,64);G=(31,43,50,59,62);B=(35,42,50,57,66);A=(33,45,52,57,64)
    for a,c,d,g in [(0,D,3.54,.079),(3.51,G,1.97,.098),(5.5,A,1.92,.119),(7.5,B,2.4,.097),
                    (10,D,2.46,.132),(12.49,G,1.97,.129),(14.5,A,1.99,.14),(16.5,B,1.98,.157),
                    (18.52,D,1.99,.143),(20.5,G,2,.109),(22.5,A,1.97,.099),(24.5,D,3,.102),(27.43,D,2.38,.065)]:
        s.archer(a,d,c,g,back=a<10 or a>20)
    for a,notes in [(.28,[50,57,64,66]),(3.49,[43,50,57,62]),(5.5,[45,52,57,64]),
                    (7.49,[47,54,59,62,66]),(10,[50,57,64,69,66]),(12.5,[43,50,57,62]),
                    (14.5,[45,52,59,64]),(16.5,[47,54,62,66]),(18.5,[50,57,64,69]),
                    (20.5,[43,50,59,62]),(22.5,[45,52,59,64]),(24.52,[50,57,64,66])]:
        for k,note in enumerate(notes):
            at=a+k*(.655 if a<3 or a>=24 else .489)
            s.qin(at,note,.176 if k==0 else .142,-.38,1.83,bend=.009 if k==3 else 0,soft=True)
    for a,note,d,g in [(1.24,66,.69,.079),(2.1,69,1.16,.09),(3.574,71,.94,.108),
                         (4.632,69,.58,.106),(5.49,66,1.1,.117),(6.76,64,.46,.087),
                         (7.51,62,.66,.09),(8.256,64,.39,.086),(8.75,66,1.01,.105),
                         (10.08,69,1.27,.105),(11.654,71,.619,.104),(12.49,74,1.29,.105),
                         (14.1,71,.32,.11),(14.547,69,1.67,.129),(20.7,71,.63,.084),
                         (21.53,69,.75,.086),(22.52,64,1.57,.105),(24.64,66,.8,.094),
                         (25.61,69,1.04,.1),(26.8,64,.39,.099),(27.39,62,1.61,.09)]:
        s.xiao(a,note,d,g,.24,-.059)
    for a,n,g in [(3.48,55,.237),(7.5,74,.232),(9.74,110,.104),(10,58,.321),
                  (12.46,64,.273),(14.5,66,.204),(16.5,52,.366),(18.49,55,.26),(20.5,65,.16)]:
        s.dagu(a,g,n,.13,low=n<76)
    s.harp(3.12,[62,66,69,74],.42,.13)
    s.harp(9.43,[78,74,71,69,66,64,62],.55,.125)
    for a,notes in [(10,[50,57,62,66]),(12.5,[43,50,55,59]),(14.5,[45,52,57,64])]:
        s.ost(a,notes,.057)
    s.pipa(15.54,69,.88,.079,-.23)
    s.gong(16.49,.076,163,.39)
    s.cantus([(16.5,74,.954),(17.52,71,.54),(18.15,69,.32),(18.52,66,.72),(19.32,64,.38),(19.76,62,1.07)],.114)
    s.harp(20.49,[59,62,66,69,71],1.05,.101)
    s.glass(23.59,81,.072,.61,2.74)
    s.glass(24.49,86,.121,-.24,3.14)
    s.glass(25.52,93,.062,.32,2.46)
    s.qin(27.42,50,.195,-.23,2.38,soft=True)
    s.glass(28.18,81,.065,.37,1.6)

def write_mix(dest):
    river()
    music()
    mix=s.strings+s.pluck+s.bamboo+s.bed+s.drums+s.air+s.hall()*.88
    mix*=s.lerp(s.T,0,0,.82,.927,3,1,7,.95,10,.9,16.5,1,21,.92,24.39,.86,25.25,.94,28.28,.75,29.9,0)
    for i in range(2):
        mix[i]=s.band(mix[i]-.226*s.band(mix[i],250,971,1)+.132*s.band(mix[i],2360,10910,1),34,16370)
    mix*=10**((-16.25-s.meter(mix))/20)
    peak=maximum_filter1d(np.abs(mix).reshape(2,-1,96).max(axis=(0,2)),25)
    gain=gaussian_filter1d(np.minimum(1,.789/(peak+1e-8)),2.53)
    mix*=np.interp(s.T,(np.arange(len(gain))+.5)*96/s.R,gain)
    s.stats('Bianjing',mix)
    assert np.isfinite(mix).all() and np.max(np.abs(mix))<.9
    dest.mkdir(exist_ok=True,parents=True)
    write(dest/'river.wav',s.R,np.rint(32767*mix[:,:30*s.R].T).astype('<i2'))
if __name__=='__main__':
    write_mix(Path(sys.argv[1]) if len(sys.argv)>1 else Path('cityview'))
