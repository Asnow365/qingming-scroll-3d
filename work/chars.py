from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
import json
f=TTFont('brush.ttf')
g=f.getGlyphSet()
class Pen(BasePen):
 def __init__(self):super().__init__(g);self.paths=[]
 def point(self,q):
  x,y=q
  p=[round(100*x/f['head'].unitsPerEm-50),round(100*y/f['head'].unitsPerEm-35)]
  if not self.paths[-1] or self.paths[-1][-1]!=p:self.paths[-1].append(p)
 def _moveTo(self,q): self.paths.append([]);self.point(q)
 def _lineTo(self,q): self.point(q)
 def _qCurveToOne(self,q,r):
  p=self._getCurrentPoint()
  if abs(p[0]+r[0]-2*q[0])+abs(p[1]+r[1]-2*q[1])>100:self.point(tuple((p[i]+2*q[i]+r[i])/4 for i in range(2)))
  self.point(r)
out={}
for c in set('茶酒米香客店脚正孙羊肉面药布锦绣罗绸缎铺炊饼食油伞鱼杂货纸扇楼新果炭陈家彩糕瓜汤张医赵古玩饭馆上好京瓦杨茶坊清明上河图汴梁东水门绢绒木器春山海鲜糖肆行'):
 p=Pen();g[f.getBestCmap()[ord(c)]].draw(p);out[c]=[k for k in p.paths if len(k)>2]
open('chars.json','w').write(json.dumps(out,separators=(',',':'),ensure_ascii=False))
