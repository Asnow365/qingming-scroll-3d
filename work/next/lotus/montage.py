"""汴河拾莲 · original cue and locked storyboard timing. Run in work/next."""
from pathlib import Path
import sys
import subprocess
sys.path.insert(0, str(Path('sisters').resolve()))
import score as s
import numpy as np
from scipy.io.wavfile import write
from scipy.ndimage import maximum_filter1d, gaussian_filter1d

root = Path('lotus')
frames = sorted((root/'frames').glob('*.png'))
lengths = (48, 27, 33, 33, 24, 27, 42, 78)
assert len(frames)==len(lengths) and sum(lengths)==13*24
audio = Path('tests/rig/audio/lotus.wav')

def cue():
    # Before the pull, the city's sound is closer than the instruments.
    t = s.ticks(13)
    for p in [-.83,.83]:
        level = s.lerp(t,0,.64,1.9,.9,2.2,.49,3.7,.54,4.4,.12,6,.17,6.85,.54,
                       7.8,.12,8.05,1,9.63,.59,12.7,.56,13,0)
        wave = s.wind(t,211,1190)*.59+s.wind(t,1190,6120)*.25
        s.put(s.air,0,wave*level*(1+.23*s.drift(t,8)),.056,p,.23)
        for time in (.32,1.02,1.73,2.24,6.68,8.12,8.66,9.7,10.08,10.9,11.78):
            for i in range(9):
                a = s.ticks(.085)
                drop = s.sin(s.phase(s.un(550,1940)*(1+11*a)))*s.bell(a,.001,.012)
                s.put(s.air,time+s.un(0,.37),drop,s.un(.009,.032),p,.29)
    s.birds(.43,-.72)
    s.archer(-.05,2.02,(38,45,50,57,64),.091,.12,back=True)
    s.harp(.16,[50,57,62,64],.84,.25)
    s.xiao(.52,69,.8,.084,.17,-.095)
    s.qin(1.56,62,.22,soft=True)
    # Thread pulls to screen right. Draw, kick off, drop, coil, then hold.
    s.rush(1.995,.52,.126,-.74,294)
    s.glass(2,86,.214,.16)
    s.glass(2.105,93,.109,.43)
    s.qin(2.26,57,.28,d=.89,bend=.1)
    s.swell(2.31,3.18,.117)
    s.rim(2.95,.11,.44)
    s.draw(3.474,.23,.36)
    s.dagu(3.125,.52,54,low=True)
    s.archer(3.11,1.39,(33,40,50,57,64),.163,.21,back=True)
    s.pipa(3.68,62,.64,.22,-.49)
    s.rush(4.41,.514,.293,-.74,105)
    s.dagu(4.5,.63,51,-.17,True)
    s.rim(4.57,.21,-.55,True)
    s.rim(4.66,.13,-.61)
    s.archer(4.5,1.39,(38,45,53,57,62),.178,.14,.39)
    s.cantus([(4.49,69,.56),(5.04,72,.27),(5.34,74,.49)],.116,True)
    s.qin(4.91,57,.24)
    s.dagu(5.13,.32,89,.46)
    s.dagu(5.44,.30,73)
    s.rush(5.865,.65,.33,-.66,92)
    s.dagu(5.875,.49,56,.11,True)
    s.archer(5.868,1.008,(34,41,50,57,65),.172,.13,back=True)
    s.harp(5.89,[77,74,72,69,65,62,57,53],.83,.231)
    s.rush(6.85,.39,.16,.69,157,True)
    s.rim(6.875,.19,.43)
    s.dagu(6.87,.36,89,.37)
    s.qin(6.89,45,.41,.43,.72,-.046)
    s.gong(7.74,.073,146,.21,True)
    s.swell(6.97,7.764,.158,-.26)
    # A breath of silence at the cut. Two directional sword sounds.
    s.rush(7.925,.189,.322,-.8,148)
    s.rush(7.966,.148,.315,.87,208)
    s.crash(8,.515,.04,2)
    s.dagu(8.013,.58,48,low=True)
    s.gong(8.014,.112,140,-.2)
    s.archer(8.035,1.61,(38,45,50,57,62),.17,.33,.25)
    for p in [-.89,.89]:
        a = s.ticks(1.29)
        splash = s.wind(a,166,1307)*.56+s.wind(a,1200,6971)*.34
        s.put(s.air,8.019,splash*s.bell(a,.03,.37)*s.e(a),.184,0,.29,p)
    # Identical pitches as the first reveal, returning to the middle of the stereo field.
    s.glass(9.725,86,.19,.045,2.2)
    s.glass(9.875,93,.082,-.079,2.1)
    s.archer(9.71,2.74,(38,45,52,57,62),.081,.27,back=True)
    s.qin(9.8,50,.24,-.17,d=2.08,soft=True)
    s.qin(10.12,57,.21,.18,soft=True)
    s.qin(10.42,62,.177,.32,soft=True)
    s.xiao(10.33,74,.59,.081,.17,-.064)
    s.xiao(10.95,69,.39,.073,.17,-.029)
    s.xiao(11.35,62,.68,.071,.17,.035)
    s.glass(11.78,81,.068,.1,1.14)
    mix = (s.bed+s.pluck+s.bamboo+s.strings+s.horns+s.drums+s.air+s.steel+.69*s.hall())[:,:len(t)]
    mix *= s.lerp(t,0,0,.103,1,7.69,1,7.785,.11,7.84,.11,7.926,1,9.24,1,9.71,.76,
                  10.01,.97,11.81,.96,12.34,.66,12.966,0)
    mix = s.band(mix,36,16480)
    def loudness():
        pad=s.blank()
        pad[:,:len(t)] = mix
        return s.meter(pad)
    mix *= 10**((-15.4-loudness())/20)
    pk=np.max(np.abs(mix).reshape(2,-1,96),axis=(0,2))
    gain=gaussian_filter1d(np.minimum(1,.79/(maximum_filter1d(pk,19)+1e-7)),2.6)
    mix *= np.interp(t,(np.arange(len(gain))+.5)*96/s.R,gain)
    assert np.isfinite(mix).all() and np.max(np.abs(mix)) < .9
    print('Mix',round(loudness(),2),'LUFS. Peak',s.ampdb(np.max(np.abs(mix))))
    write(audio,s.R,np.rint(mix.T*32767).astype('<i2'))

def encode():
    cmd=['ffmpeg','-loglevel','error','-y','-filter_complex_threads','1']
    filters=[]
    for i,(img,count) in enumerate(zip(frames,lengths)):
        cmd+=['-framerate','24','-i',str(img)]
        filters.append(f'[{i}:v]crop=1920:816,setsar=1,scale=out_color_matrix=bt709:out_range=tv,'
                       f'format=yuv420p,loop=loop={count-1}:size=1:start=0,setpts=N/(24*TB)[a{i}]')
    filters.append(''.join(f'[a{i}]' for i in range(8))+'concat=n=8:v=1:a=0,'
                   'fps=24,fade=in:s=0:n=8,fade=out:s=293:n=18[out]')
    cmd+=['-i',str(audio),'-filter_complex',';'.join(filters),'-map','[out]','-map','8:a',
          '-c:v','libx264','-preset','medium','-threads','2','-crf','14','-pix_fmt','yuv420p',
          '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',
          '-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart',
          '-metadata','title=汴河拾莲 · 有声分镜','-metadata','comment=AI keyframe storyboard, eight held frames.',
          str(root/'Lotus-Storyboard.mp4')]
    subprocess.run(cmd,check=True)
if __name__ == '__main__':
    cue()
    encode()
