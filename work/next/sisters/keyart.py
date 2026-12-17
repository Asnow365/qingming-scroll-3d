"""Render a still of the hard parry, using the movie's lens without shutter integration."""
import subprocess
from film import Film

if __name__=='__main__':
    frame=Film(3840,1632).render(512)
    subprocess.run([
        'ffmpeg','-nostdin','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24',
        '-video_size','3840x1632','-i','-','-filter_threads','1','-vf','scale=1920:816:flags=lanczos',
        '-frames:v','1','-q:v','1','-pix_fmt','yuvj444p','TwinBlades.jpg'
    ],input=frame.tobytes(),check=True)
