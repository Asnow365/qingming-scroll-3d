"""Finish the 24 fps camera negative. No network assets or system font fallback."""
from pathlib import Path
import os, subprocess, sys, json
os.chdir(Path(__file__).resolve().parents[1])
root=Path('demo/cache')
def probe(path):
    return json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(path)]))
def run(args):
    subprocess.run(['ffmpeg','-v','error','-nostdin','-y','-filter_threads','1','-threads','2',*map(str,args)],check=True)
lines=[
    (5.64,8.59,'儿，清明将至。'),
    (9.04,11.86,'回家吃碗面吧。'),
    (14.58,16.31,'快落桅！'),
    (17.24,18.84,'抓紧缆绳！'),
    (20.96,21.97,'过了！'),
    (28.03,29.48,'娘！'),
    (29.86,31.39,'我回来了。'),
    (31.48,33.15,'面还热着呢。')]
def caption(text,start,end,x='(w-text_w)/2',y='h-104',size=51,fade=.13,border=2,extra='',color='fff7e1'):
    alpha=f"min(1,min((t-{start})/{fade},({end}-t)/{fade}))"
    return (f"drawtext=fontfile=../brush.ttf:text='{text}':fontsize={size}:fontcolor=0x{color}:"
            f"x={x}:y={y}:borderw={border}:bordercolor=0x160e07@0.58:shadowcolor=0x0a1211@0.82:"
            f"shadowx=2:shadowy=3:alpha='{alpha}':enable='between(t,{start},{end})'"+extra)
def titles():
    # The seal is made with the same calligraphic type as the shop plaques.
    p=[caption('归',.75,5.16,277,188,172,.7,1),
       caption('汴',1.00,5.22,274,370,173,.65,1),
       caption('清\n明',1.44,4.93,230,439,31,.44,0,':line_spacing=4:box=1:boxcolor=0x9b281b@0.93:boxborderw=7')]
    p.extend(caption(s,a,b,fade=.082 if 14<a<23 else .177) for a,b,s in lines)
    p.extend(['fade=in:st=0:d=0.75:color=0x161711',
              "drawbox=color=0x160e05@0.36:t=fill:enable='gte(t,33.25)'",
              caption('归 汴',33.27,35.95,y=274,size=142,fade=.32,border=1),
              caption('据张择端《清明上河图》创作',33.41,35.99,y=475,size=39,fade=.37,border=1),
              'fade=out:st=35.23:d=0.72:color=0x0a0805','setsar=1'])
    return ','.join(p)
if __name__=='__main__':
    filters=titles()
    if '--proof' in sys.argv:
        for i in [70,155,250,298,331,359,376,441,471,510,551,633,691,759,816]:
            run(['-i',root/f'f{i}.ppm','-vf',f"scale=1920:816,setpts=PTS+{i/24}/TB,"+filters+",scale=960:408",'-frames:v',1,'-update','1','-q:v',2,root/f'proof{i}.jpg'])
        sys.exit()
    source=root/'cut.mp4'
    source_meta=probe(source)
    assert abs(float(source_meta['format']['duration'])-36)<.05,source_meta['format']
    out=root/'master.mp4'
    inputs=['-i',source,'-i','demo/score.wav']
    edit=['-map','0:v','-map','1:a','-vf',filters]
    # For a replacement take, sync the first frame to the bridge close-up at frame 330.
    # The full scene renderer already includes the new staging.
    take=root/'insert.mp4'
    if take.is_file() and '--native' not in sys.argv:
        assert int(probe(take)['streams'][0]['nb_frames'])==36
        inputs+=['-threads','1','-i',take]
        cut='[0:v]settb=1/24,setpts=N[base];[2:v]settb=1/24,setpts=N+330[shot];[base][shot]overlay=enable=\'between(n,330,365)\':eof_action=pass:repeatlast=0,'
        edit=['-filter_complex_threads','1','-filter_complex',cut+filters+'[v]','-map','[v]','-map','1:a']
    run([*inputs,*edit,
         '-c:v','libx264','-preset','fast','-threads','2','-crf','15','-maxrate','19M','-bufsize','32M',
         '-g','48','-c:a','aac','-b:a','256k','-ar',48000,'-ac',2,'-pix_fmt','yuv420p',
         '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-t',36,'-movflags','+faststart',
         '-metadata','title=归汴','-metadata','comment=取景于清明上河图三维长卷','-metadata:s:a:0','language=zho',out])
    v,a=probe(out)['streams']
    # Some filter chains leave the final sample duration unset. Retain decode
    # and presentation order while writing one exact 1/24-second sample per frame.
    if abs(float(v['duration'])-36)>.001 and int(v['nb_frames'])==864 and v['time_base']=='1/12288':
        fixed=root/'fixed.mp4'
        run(['-i',out,'-map','0:v','-map','0:a','-c','copy','-bsf:v',
             'setts=pts=PTS:dts=DTS:duration=512','-video_track_timescale',12288,'-movflags','+faststart',fixed])
        os.replace(fixed,out)
        v,a=probe(out)['streams']
    assert (v['width'],v['height'],v['codec_name'],v['r_frame_rate'],int(v['nb_frames']))==(1920,816,'h264','24/1',864)
    assert a['codec_name']=='aac' and int(a['sample_rate'])==48000 and a['channels']==2
    assert max(abs(float(t['duration'])-36) for t in [v,a])<.025
    assert 4e6<out.stat().st_size<100*2**20
    run(['-xerror','-i',out,'-f','null','-'])
    run(['-ss','8.81','-i',out,'-frames:v',1,'-q:v',2,'-pix_fmt','yuvj420p','-update','1',root/'poster.jpg'])
    os.replace(root/'poster.jpg',root/'legacy-poster.jpg')
    os.replace(out,root/'Guibian-original.mp4')
    print('归汴 · 36s, 864 frames, 1920×816, AAC stereo. Decode passed.')

