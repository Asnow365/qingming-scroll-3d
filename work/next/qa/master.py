"""Decode the picture and both channels, check presentation cadence and inspect the edit."""
from pathlib import Path
import json,os,subprocess
import numpy as np

os.chdir(Path(__file__).resolve().parents[1])
path='TwinBlades.mp4'
def probe(*args):
    return json.loads(subprocess.check_output(['ffprobe','-v','error',*args,'-of','json',path]))
def decode(*args):
    return subprocess.check_output(['ffmpeg','-v','error','-xerror','-threads','2','-filter_threads','1','-i',path,*args,'pipe:1'])
pts=probe('-select_streams','v:0','-show_frames','-show_entries','frame=best_effort_timestamp_time')
t=np.array([float(p['best_effort_timestamp_time']) for p in pts['frames']])
assert len(t)==864 and np.max(np.abs(t-np.arange(864)/24))<.00001
rgb=np.frombuffer(decode('-an','-vf','scale=240:102:flags=area','-f','rawvideo','-pix_fmt','rgb24'),np.uint8).reshape(864,102,240,3)
still=np.all(rgb[1:]==rgb[:-1],axis=(1,2,3))
assert not np.any(still[14:841]),np.flatnonzero(still)
light=rgb.astype('f')@np.array([.2126,.7152,.0722],dtype='f')
assert light[18:841].mean((1,2)).min()>6
assert light[140].mean()>light[450].mean()
print('864 video timestamps, 24 fps, no duplicate frames during action')
pcm=np.frombuffer(decode('-vn','-ar','48000','-ac','2','-f','f32le'),'<f4').reshape(-1,2)
assert abs(len(pcm)-36*48000)<1025
assert np.isfinite(pcm).all() and np.abs(pcm).max()<1
assert np.std(pcm[:,0]-pcm[:,1])>.001
print('Audio samples per channel',len(pcm),'peak dBFS',round(float(20*np.log10(np.abs(pcm).max())),2))
for hit in [5.6,9.5,14.65,18.75,21.32,22.62,24.8,28.2,29.12]:
    at=round(hit*48000)
    buf=pcm[at-2400:at+4800]
    power=float(10*np.log10(np.mean(buf**2)))
    assert power>-45
    print(f'{hit:6.2f}s  frame {round(24*hit):3d}  RMS {power:.1f} dBFS')
