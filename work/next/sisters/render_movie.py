"""Produce the film in verified 3-second runs. Only mux a complete 864-frame picture."""
from film import *
import fcntl,shutil,json,hashlib
from datetime import datetime,timezone
def now():return datetime.now(timezone.utc).strftime('%H:%M:%S')
def run(*args):subprocess.run(['ffmpeg','-hide_banner','-nostdin','-y','-loglevel','error',*map(str,args)],check=True)
def count(p):
 return int(subprocess.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=nb_frames','-of','csv=p=0',str(p)]))
def grade(first):
 # t in the expression is relative to the beginning of the 72-frame run.
 parts=['scale=1920:816:flags=lanczos:in_range=full:out_range=tv:out_color_matrix=bt709','format=yuv420p','setsar=1']
 if first==0:parts.append('fade=in:st=0:d=0.55:color=0x061322')
 if first==792:
  # Dim luma in video range while keeping the warm lanterns. Repeated low-alpha
  # fills on a 4:2:0 buffer would accumulate chroma rounding at the end card.
  for j in range(1,10):
   enable=f'eq(n,{j+6})' if j<9 else 'gte(n,15)'
   parts.append(f"lutyuv=y='(val-16)*{1-.038*j:.3f}+16':u='(val-128)*{1-.018*j:.3f}+128':v='(val-128)*{1-.018*j:.3f}+128':enable='{enable}'")
  for text,x,y,size,offset,extra in [('汴 月 双 锋','(w-text_w)/2',251,130,.62,''),('汴\n京','(w/2+369)',291,27,.82,':box=1:boxcolor=0x982d27@.96:boxborderw=6:line_spacing=6'),('清 明 上 河 图   ·   小 白 与 小 青','(w-text_w)/2',449,31,1.04,'')]:
   parts.append(f"drawtext=fontfile=../brush.ttf:text='{text}':x={x}:y={y}:fontsize={size}:fontcolor=0xffefcc:shadowx=2:shadowy=4:shadowcolor=0x020a13@0.76:alpha='min(1,max(0,(t-{offset})/.31))'"+extra)
  parts+=['fade=out:st=2.48:d=.49:color=0x02070c']
 return ','.join(parts).replace('d=.49','d=0.49')
out=cache/'negative'
def shoot(revise=()):
 out.mkdir(parents=True,exist_ok=True)
 lock=(out/'lock').open('a');fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
 W,H=2320,986
 prod=None;start=time.monotonic();n=0
 for first in [i for i in range(0,864,72) if i not in revise]+list(revise):
  part=out/f'{first:04}.mp4'
  if first not in revise and part.exists() and count(part)==72:continue
  if prod is None:prod=Film(W,H)
  tmp=out/'writing.mp4'
  cmd=['ffmpeg','-hide_banner','-loglevel','error','-nostdin','-y','-filter_threads','1','-f','rawvideo','-video_size',f'{W}x{H}','-pixel_format','rgb24','-framerate','24','-i','pipe:0','-vf',grade(first),'-c:v','libx264','-preset','fast','-crf','14','-maxrate','17800k','-bufsize','18M','-threads','2','-pix_fmt','yuv420p','-g','72','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709',tmp]
  with subprocess.Popen(cmd,stdin=subprocess.PIPE) as enc:
   for f in range(first,first+72):
    # 120 degree shutter over moving blades and whip pans. Never blend across an edit.
    moving=shot(f/24)==shot((3*f+1)/72) and shot(f/24) in (1,3,4,6,7,9,12,14,15,16,17,18,19,20,22)
    # More temporal samples through acrobatics and quick turns.
    sample=1
    if moving and shot(f/24) in (3,4,6,7,9,12,14,15,16,17,19):
     sample=3 if shot(f/24) in (4,9,14,15,16) else 2
    pic=prod.render(f,expose=moving,samples=sample)
    if moving:
     sub=prod.render(f,1,expose=True,samples=sample)
     pic=((pic.astype('u2')+sub+1)>>1).astype('u1')
    enc.stdin.write(pic.data)
    if f in [33,65,109,137,204,227,266,343,351,404,449,450,477,510,512,543,595,599,601,612,625,639,651,658,666,672,685,692,700,705,708,739,768,809]:
     Image.fromarray(pic).save(out/(str(f)+'.jpg'),quality=96,subsampling=0)
    n+=1
    if n%8==0:print(now(),f+1,'of 864',round((time.monotonic()-start)/n,3),'s/f',shutil.disk_usage('.').free>>20,'MiB',flush=True)
   enc.stdin.close()
   assert enc.wait()==0
  assert count(tmp)==72
  tmp.replace(part)
 print(now(),'All 864 done')
def mux():
 files=[out/f'{i:04}.mp4' for i in range(0,864,72)]
 assert all(p.is_file() and count(p)==72 for p in files)
 (out/'cut.txt').write_text(''.join("file '"+p.name+"'\n" for p in files))
 wav=cache/'audio'/'score.wav'
 if not wav.is_file():wav=Path('sisters/score.wav')
 m=out/'mux.mp4'
 run('-f','concat','-safe','0','-i',out/'cut.txt','-i',wav,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart','-metadata','title=汴月双锋 · 小白与小青','-t','36',m)
 assert count(m)==864 and m.stat().st_size<100*1024**2
 run('-xerror','-threads','2','-i',m,'-f','null','-')
 m.replace('TwinBlades.mp4')
 print(now(),'Film OK',Path('TwinBlades.mp4').stat().st_size)
if __name__=='__main__':
 if 'mux' not in sys.argv:
  revise=tuple(int(x) for x in sys.argv[1:])
  assert all(x in range(0,864,72) for x in revise)
  shoot(revise)
 mux()
