"""Build the two-sister gallery. Runtime files live beside the HTML and need no CDN.

Run after npm ci in work/. The GLBs are fetched lazily over local HTTP. Run
python3 -m http.server 8000 in work/next, then open /figures.html or /watch.html.
"""
from pathlib import Path as P
import base64, io, re, subprocess
from fontTools import subset
from fontTools.ttLib import TTFont

folder = P(__file__).resolve().parent

def lettering(chars):
    font = TTFont(folder / '../brush.ttf', recalcTimestamp=False)
    if any(ord(c) not in font.getBestCmap() for c in chars):
        raise ValueError('The brush font is missing a required character')
    sub = subset.Subsetter()
    sub.populate(text=chars)
    sub.subset(font)
    font.flavor = 'woff'
    stream = io.BytesIO()
    font.save(stream)
    return base64.b64encode(stream.getvalue()).decode('ascii')

def license_text(name):
    source = (folder / name).read_text(encoding='utf-8').replace('--','- -')
    return '\n'.join(row.rstrip() for row in source.splitlines())

def make(name, text):
    path = folder / name
    if not path.exists() or path.read_text(encoding='utf-8') != text:
        path.write_text(text, encoding='utf-8')
    print(name, path.stat().st_size)

def build():
    # The public, local playback page keeps its own subset of the same typeface.
    # Keep font licensing in the HTML when it is used independently.
    ofl = license_text('../OFL.txt')
    film = (folder / 'watch.html').read_text(encoding='utf-8')
    film = re.sub(r'(?<=base64,)[A-Za-z0-9+/=]+(?=\) format\(.woff.\))',
                  lettering('清明上河图汴京月双锋归'), film, count=1)
    film = re.sub(r'<!-- WATCHLICENSE.*?-->', lambda _: '<!-- WATCHLICENSE\n' + ofl + '\n-->',
                  film, count=1, flags=re.S)
    make('watch.html', film)

    script = subprocess.check_output(['../node_modules/.bin/esbuild','portraits.js',
                                      '--bundle','--minify','--legal-comments=none'],
                                     cwd=folder, text=True)
    html = (folder / 'portraits.html').read_text(encoding='utf-8')
    html = html.replace('LETTERDATA', lettering('清明上河图汴京小青白姐妹阿剑双锋人物鉴演武'))
    html = html.replace('SCRIPTDATA', script.replace('</script','<\\/script'))
    html = html.replace('LICENSES', license_text('../node_modules/three/LICENSE')+'\n'+ofl)
    make('figures.html', html)

if __name__ == '__main__':
    build()
