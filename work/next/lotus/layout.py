"""From work/next, run after building demo/cache and tests/rig/city.so.
Only draw the original city, its river traffic and the background population.
"""
import ctypes as ct
import subprocess
import numpy as np

# For each pair, rows describe start and end of a camera move.
# Count, (target xyz, radius, yaw, pitch, clock, dusk, light yaw, altitude, focal / height)
axes=[
(0,[0,2.4,1,57,1.017,.31,.15,0,.49,.22,1.46]),
(48,[0,2.4,1,47,1.143,.23,2.15,0,.49,.22,1.46]),
(0,[0,3.8,0,34,1.40,.128,.45,0,1.72,.28,1.45]),
(60,[0,3.8,0,28,1.22,.106,2.95,0,1.72,.28,1.45]),
(0,[-180,5,0,29,1.266,.19,13.8,.48,.85,.078,1.31]),
(33,[-180,5,4,29,1.174,.15,15.175,.48,.85,.078,1.31]),
(0,[9,0,8,38,.54,1.24,14,.73,.68,.044,1.02]),
(24,[10,0,6,23,.19,1.35,15,.84,.68,.044,1.02]),
(0,[0,3,1,23,1.54,-.05,31.5,1,1.57,.198,1.17]),
(27,[0,3,1,22,1.42,-.066,32.625,1,1.57,.198,1.17]),
(0,[0,4,.1,31,1.09,-.11,31.2,1,1.13,.261,1.54]),
(120,[0,4,.1,35,1.23,-.09,36.2,1,1.13,.261,1.54])]

def cameras():
    for (_, start), (count, end) in zip(axes[::2], axes[1::2]):
        for u in (np.arange(count) + .5) / count:
            v = .63*u + .37*u*u*(3-2*u)
            data = (1-v)*np.array(start) + v*np.array(end)
            data[6] = (1-u)*start[6] + u*end[6]
            yield data

def encode(frame, w=1280, h=544):
    pipe = subprocess.Popen([
        'ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
        '-s', f'{w}x{h}', '-r', '24', '-i', '-', '-an', '-vf',
        'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
        '-c:v', 'libx264', '-threads', '2', '-crf', '17', '-preset', 'medium',
        '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',
        '-movflags', '+faststart','-metadata','title=汴河拾莲 · 三维运镜底片',
        'lotus/Bian-Layout.mp4'], stdin=subprocess.PIPE)
    with pipe:
        for n, camera in enumerate(cameras(), 1):
            pipe.stdin.write(frame(camera))
            if n%24==0:
                print(n, flush=True)
    assert n == 312 and pipe.returncode == 0

if __name__ == '__main__':
    city = ct.CDLL('./tests/rig/city.so')
    city.startCity.argtypes = [ct.c_int, ct.c_int]
    city.startCity.restype = None
    city.cityFrame.argtypes = [ct.c_void_p]*3
    city.cityFrame.restype = None
    w,h = 1280,544
    city.startCity(w,h)
    color = np.empty((h,w,3), np.uint8)
    depth = np.empty((h,w), np.float32)
    def frame(cam):
        x,y,z,d,r,p,t,night,m,a,f = cam
        par = np.array([x,y,z,d,r,p,t,d,0,0,night,m,a,f,0],np.float32)
        city.cityFrame(par.ctypes.data,color.ctypes.data,depth.ctypes.data)
        return color.tobytes()
    encode(frame,w,h)
