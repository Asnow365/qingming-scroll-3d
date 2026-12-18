"""Two additional looping aerial views for the project page. Run from work/next."""
import math
import sys
from pathlib import Path
from PIL import Image
from views import open_city

def camera(market, u, clock):
    s, c = math.sin(math.tau*u), math.cos(math.tau*u)
    if market:
        return [-175+2.7*c, 5, 0.9+1.8*s, 73+6*c, -1.14+.188*s, .431+.077*c,
                27+clock, .749+.042*c, -1.44, .081, 1.435]
    return [10+2.6*c, 2.6, 5.1+2*s, 88+8*c, .698+.22*s, .603+.102*c,
            6+clock, .049, 1.043, .21, 1.532]

def panorama(render, out, market):
    fps, n, tail = 15, 75, 10
    dest=out/('Lanterns.webp' if market else 'Waterway.webp')
    first=[]
    frames=[]
    for j in range(-tail,n):
        p=camera(market,(j%n)/n,j/fps)
        rgb=render(p,camera(market,((j+.36)%n)/n,(j+.36)/fps))
        im=Image.fromarray(rgb).resize((800,320),Image.Resampling.LANCZOS)
        if j<0:
            first.append(im)
            continue
        if j>=n-tail:
            # Same camera pose on both exposures. Ease water and crowd motion through the seam.
            i=j-n+tail
            im=Image.blend(im,first[i],.5-.5*math.cos(math.pi*(i+1)/tail))
        frames.append(im)
        if j%15==0:print(dest.stem,j,flush=True)
    # Independent frames stop low-contrast patches of evening mist from persisting.
    durations=[round(1000*(i+1)/fps)-round(1000*i/fps) for i in range(n)]
    frames[0].save(dest,save_all=True,append_images=frames[1:],duration=durations,
                   quality=76,kmin=1,kmax=1,method=4,loop=0)
    with Image.open(dest) as im:
        assert im.n_frames==n and im.info['loop']==0
    print(dest.name,dest.stat().st_size,flush=True)

if __name__=='__main__':
    out=Path(sys.argv[1]) if sys.argv[1:] else Path('tests/cityview')
    out.mkdir(parents=True,exist_ok=True)
    render=open_city(1400,560)
    for market in (False,True):
        panorama(render,out,market)
