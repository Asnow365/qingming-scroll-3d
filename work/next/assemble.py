from pathlib import Path as P
import re,os,subprocess
os.chdir(P(__file__).resolve().parent)
base=P("v1/model.js").read_text().splitlines()
parts=[('glyph',64,71),('timber',85,185),('people',186,290),('trees',291,337),('stall',338,357),('bridge',358,489),('terrain',490,563),('farm',564,596),('docks',597,622),('gate',623,685),('market',686,717),('city',718,747),('extra',748,781)]
for name,a,b in parts[::-1]:
 f=P("parts/"+name+".js")
 if f.exists():base[a-1:b]=f.read_text().splitlines()
s='\n'.join(base)+'\n'
s=s.replace('C=A*cos(a)+B*sin(a);S=B*cos(a)-A*sin(a)','C=A*cos(a)-B*sin(a);S=B*cos(a)+A*sin(a)')
if "__glyphs__" not in s:
 s=s.replace("let g=glyphs[c];if(n+g.length>399990)flush(tag,iswet)", "let g=glyphs[c];if(n+g.length>399990)flush(tag,iswet)")
# Remove zero-area faces in all outputs.
s=s.replace("function tri(a,b,c,t){if(n>399950)", """function tri(a,b,c,t){
 if(a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2]||b[0]===c[0]&&b[1]===c[1]&&b[2]===c[2]||a[0]===c[0]&&a[1]===c[1]&&a[2]===c[2])return
 if(n>399950)""")
s=s.replace("seed=2147;terrain();", P('parts/lower.js').read_text()+'\nseed=2147;terrain();')
s=s.replace('function world(emit){','function world(emit,hierarchy=null,waterEvents=null){').replace('seed=2147;terrain();',P('parts/objects.js').read_text()+'\nseed=2147;terrain();')
s=s.replace('function farm(){',P('parts/rural.js').read_text()+'\nfunction farm(){')
s=s.replace('function city(){','function city(){\n'+P('parts/courts.js').read_text()+'\n')
s=s.replace('function bridge(){', P('parts/hong.js').read_text()+'\nfunction bridge(){')
s=s.replace(' col[j]=c>>16;', ' if(onArch)pos[i+1]+=liftToDeck(pos[i],pos[i+1],pos[i+2]);\n col[j]=c>>16;')
P('model.js').write_text(s)
new='孙羊正店香醪赵太丞家王员外生药茶汤香饮子脚店解库刘家彩帛匹纸马油糕陈家京瓦杂货十千美酒店香饮子上色沉檀拣专医方脉治病丸散膏药引花果扇字画香汤圆子烧鸡古玩杭罗解库茶肆茶坊赵家细面客邸南食铺粮行十千车马休息桥市肉裹脚店'
spec=P('../chars.py').read_text().replace("'brush.ttf'","'../brush.ttf'").replace("for c in set('","for c in set('"+new)
exec(spec,{})
r=P("engine.js").read_text()
if P('parts/water.glsl').exists():
 a=r.index('uniform sampler2D reflection;')
 b=r.index('`})',a)
 r=r[:a]+P('parts/water.glsl').read_text()+r[b:]
P('render.js').write_text(r)
subprocess.run(['../node_modules/.bin/esbuild','t.js','--bundle','--platform=node','--outfile=tests/a.cjs'],check=True)
subprocess.run(['node','tests/a.cjs'],check=True)

