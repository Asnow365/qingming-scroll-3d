"""Build the self-contained figure study. Pose samples use the city's actual human() generator."""
from pathlib import Path as P
import base64,subprocess,re,sys
from fontTools import subset
from fontTools.ttLib import TTFont
temp=P('tests/portraits')
temp.mkdir(exist_ok=True,parents=True)
src=P('model.js').read_text()
src=src[:src.index('seed=2147;terrain();')].replace("from './chars.json'","from '../../chars.json'")
src+=P('portrait-details.js').read_text()
src+="""
seed=1253;
for(let [i,m,c,o] of [
 [0,'woman',0x99b7a6,{pose:'fan',turn:-.22,hat:'bun',female:true}],
 [1,'scholar',0x718f91,{pose:'talk',turn:.15,hat:'futou',beard:1,hands:[[-.16,1.074,.342],[.164,1.088,.34]]}],
 [2,'woman',0xab7580,{pose:'walk',turn:.13,hat:'bun',stride:.142,female:true,hands:[[-.278,.899,.13],[.091,1.018,.268]]}],
 [3,'pole',0xc38a54,{pose:'pole',hat:'wrap',turn:.07,beard:1}],
 [4,'child',0xb6583d,{pose:'greet',hat:'bun',size:.68,turn:-.18,hands:[[-.253,1.461,.417],[.073,.964,.274]]}],
 [5,'guard',0x53606a,{pose:'guard',hat:'guard',beard:2,turn:.13}]
]){
 human(0,0,0,0,m,c,{size:1,...o});if(i===0)plumSilk();if(i===1)scholarBook();flush('人')
}
return stats
}
"""
(temp/'sample.js').write_text(src)
font=TTFont('../brush.ttf',recalcTimestamp=False)
s=subset.Subsetter()
s.populate(text='白蛇传雨双姝湖畔小青小白归汴青衣剑客清明宋代汴京人物持扇仕女书生绛衫挑夫童子守卫小娘子旅人阿娘群像提篮行商街市')
s.subset(font)
font.flavor='woff'
font.save(temp/'letters.woff')
subprocess.run(['../node_modules/.bin/esbuild','portraits.js','--minify','--bundle','--outfile=tests/portraits/scene.js'],check=True)
h=P('portraits.html').read_text()
h=h.replace('LETTERDATA',base64.b64encode((temp/'letters.woff').read_bytes()).decode()).replace('SCRIPTDATA',(temp/'scene.js').read_text().replace('</script','<\\/script'))
h=h.replace('LICENSES','\n'.join(P(x).read_text() for x in ['../node_modules/three/LICENSE','../node_modules/earcut/LICENSE','../OFL.txt']).replace('--','- -'))
P('figures.html').write_text(h)
subprocess.run(['../node_modules/.bin/esbuild','ensemble.js','--platform=node','--bundle','--outfile=tests/portraits/ensemble.cjs'],check=True)
subprocess.run(['node','tests/portraits/ensemble.cjs'],check=True)
print('figures.html',P('figures.html').stat().st_size,'Figures.glb',P('Figures.glb').stat().st_size)
