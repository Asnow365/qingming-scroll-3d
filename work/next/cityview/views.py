"""Render Bianjing from the original city geometry. Run in work/next."""
from pathlib import Path
import ctypes as ct
import os
import sys
import time
import subprocess
from PIL import Image
import numpy as np


def open_city(w,h):
    dll=ct.CDLL(os.environ.get("CITY_LIB","./tests/rig/city.so"))
    dll.startCity.argtypes=[ct.c_int]*2
    dll.startCity.restype=None
    dll.cityFrame.argtypes=[ct.c_void_p]*3
    dll.cityFrame.restype=None
    dll.exposeCity.argtypes=[ct.c_void_p]*2
    dll.exposeCity.restype=None
    dll.startCity(w,h)
    img=np.empty((h,w,3),np.uint8)
    dep=np.empty((h,w),np.float32)
    def draw(cam,nextcam=None):
        p=params(cam)
        dll.cityFrame(p.ctypes.data,img.ctypes.data,dep.ctypes.data)
        if nextcam is not None:
            other=params(nextcam)
            dll.exposeCity(other.ctypes.data,img.ctypes.data)
        return img
    return draw

def params(cam):
    x,y,z,d,a,b,t,n,s,e,f=cam
    return np.array([x,y,z,d,a,b,t,d,0.,0.,n,s,e,f,0.],np.float32)

# Shot lengths at 24 fps. Aim point, distance, yaw, pitch, seconds in the city,
# dusk phase, sun/moon azimuth and elevation, focal length in picture heights.
SHOTS = [
    ("Ford", 84,
     [192, 1, 4, 39, 0.29, 0.47, 3.5, 0.14, 0.98, 0.122, 1.53],
     [186, 1.3, 3.2, 29, 0.1, 0.345, 7, 0.1, 0.98, 0.122, 1.44]),
    ("Quay", 96,
     [76, 2, 16.8, 64, 0.865, 0.397, 7, 0.042, 0.77, 0.21, 1.47],
     [62, 2, 16, 53, 0.786, 0.307, 11, 0.042, 0.77, 0.21, 1.47]),
    ("Fair", 60,
     [0, 5.5, 2, 21, 1.59, 0.23, 11, 0.05, 0.93, 0.261, 1.47],
     [0, 5.2, -2, 20, 1.56, 0.274, 13.5, 0.05, 0.93, 0.261, 1.48]),
    ("Rainbow", 156,
     [1, 2.8, 1, 58, 0.854, 0.383, 14.6, 0.037, 0.94, 0.22, 1.5],
     [1.5, 2.9, 1.2, 44, 1.292, 0.218, 21.1, 0.06, 0.94, 0.22, 1.47]),
    ("Gate", 96,
     [-139, 6.77, 0.45, 66, 0.99, 0.268, 21.1, 0.35, 0.87, 0.064, 1.44],
     [-139, 6.9, 0.5, 55, 1.288, 0.18, 25.1, 0.466, 0.87, 0.064, 1.48]),
    ("Market", 96,
     [-177, 4.6, -1, 53, -0.644, 0.506, 25.1, 0.534, -0.55, 0.097, 1.42],
     [-181, 4.3, -2, 42, -0.357, 0.414, 29.1, 0.786, -0.55, 0.097, 1.45]),
    ("Moonrise", 132,
     [0.1, 4, 0.1, 46, 1.176, 0.085, 29.1, 0.968, 1.392, 0.162, 1.181],
     [0.1, 4, 0, 35, 1.392, -0.036, 34.6, 1, 1.392, 0.24, 1.38]),
]


def view(shot,u):
    _,count,start,end=shot
    v=u*(.7+.3*u*(3-2*u))
    p=np.array(start)*(1-v)+np.array(end)*v
    p[6]=start[6]+u*count/24
    return p


def render_reel(out, worker=None):
    w,h=2240,952
    render=open_city(w,h)
    # Two disjoint queues for machines with enough memory to render in parallel.
    groups = ((3, 4, 0, 2), (6, 5, 1))
    for i in range(len(SHOTS)) if worker is None else groups[worker]:
        shot = SHOTS[i]
        name,count,*_=shot
        t=time.monotonic()
        vf='scale=1920:816:flags=lanczos:out_color_matrix=bt709:out_range=tv,setsar=1,format=yuv420p'
        if i==0: vf+=',fade=in:0:14'
        if i==len(SHOTS)-1:vf+=',fade=out:107:24'
        dest=out/(name+'.mp4')
        print('start',name,flush=True)
        command = [
            'ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo',
            '-s', f'{w}x{h}', '-pix_fmt', 'rgb24', '-framerate', '24', '-i', '-',
            '-filter_threads', '1', '-vf', vf, '-an', '-c:v', 'libx264',
            '-threads', '1', '-crf', '16.5', '-g', '48', '-maxrate', '21M',
            '-bufsize', '22M', '-preset', 'fast', '-colorspace', 'bt709',
            '-color_primaries', 'bt709', '-color_trc', 'bt709',
            str(dest.with_suffix('.tmp.mp4'))
        ]
        with subprocess.Popen(command, stdin=subprocess.PIPE) as enc:
            for f in range(count):
                img=render(view(shot,(f+.5)/count),view(shot,(f+1.28)/count))
                enc.stdin.write(img.data)
                if f%24==0:print(name,f,'/',count,round(time.monotonic()-t,2),flush=True)
        if enc.returncode: raise ValueError('ffmpeg failed')
        dest.with_suffix('.tmp.mp4').rename(dest)
        print('done',name,round(time.monotonic()-t,1),flush=True)

def gallery(out):
    still=open_city(5120,2176)
    for i,u in [(1,.67),(3,.56),(4,.94),(5,.7),(6,.91)]:
        name=SHOTS[i][0]
        img=Image.fromarray(still(view(SHOTS[i],u)))
        img.resize((3840,1632),Image.Resampling.LANCZOS).save(out/(name+'.jpg'),quality=95,subsampling=0,optimize=True)
        print('still',name,flush=True)

def master(out):
    assert sum(s[1] for s in SHOTS)==720
    (out/'reel.txt').write_text(''.join(f"file '{s[0]}.mp4'\n" for s in SHOTS))
    cmd = [
        'ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0',
        '-i', str(out/'reel.txt'), '-i', str(out/'river.wav'),
        '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '224k',
        '-metadata', 'title=清明上河图 · 汴京一日', '-movflags', '+faststart',
        str(out/'Bianjing.mp4')
    ]
    subprocess.run(cmd,check=True)


def preview(out):
    # Four two-second excerpts. Preserve the original camera speed.
    ranges = [(48, 96), (42, 90), (26, 74), (46, 94)]
    args = ['ffmpeg', '-loglevel', 'error', '-y', '-filter_complex_threads', '1']
    parts = []
    for i, (a, b) in enumerate(ranges):
        args += ['-threads', '1', '-i', str(out / (SHOTS[3 + i][0] + '.mp4'))]
        parts.append(f'[{i}:v]trim=start_frame={a}:end_frame={b},'
                     f'setpts=PTS-STARTPTS,scale=800:340:flags=lanczos[part{i}]')
    parts.append('[part0][part1][part2][part3]concat=n=4:v=1:a=0,fps=12[v]')
    args += ['-filter_complex', ';'.join(parts), '-map', '[v]', '-an',
             '-c:v', 'libwebp_anim', '-quality', '69', '-loop', '0',
             str(out / 'Bianjing.webp')]
    subprocess.run(args, check=True)


if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('out', type=Path, nargs='?', default=Path('tests/cityview'))
    parser.add_argument('step', nargs='?', default='all',
                        choices=['all', 'gallery', 'reel', 'preview', 'master'])
    parser.add_argument('--worker', type=int, choices=[0, 1],
                        help='Render one of two queues with the reel command.')
    args = parser.parse_args()
    if args.worker is not None and args.step != 'reel':
        parser.error('--worker applies to reel only')
    args.out.mkdir(parents=True, exist_ok=True)
    if args.step in ('gallery', 'all'):
        gallery(args.out)
    if args.step in ('reel', 'all'):
        render_reel(args.out, args.worker)
    if args.step in ('master', 'all'):
        master(args.out)
    if args.step == 'preview':
        preview(args.out)
