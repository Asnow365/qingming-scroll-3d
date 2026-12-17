function glyph(c,x,y,z,s,t){
 if(!chars[c])return
 if(!glyphs[c]){
  const loops=chars[c].map(l=>l.filter((p,i)=>!i||p[0]!==l[i-1][0]||p[1]!==l[i-1][1])).filter(l=>l.length>2)
  const encloses=(l,[x,y])=>{let inside=false;for(let i=0,j=l.length-1;i<l.length;j=i++){
    let [x1,y1]=l[i],[x2,y2]=l[j]
    if((y1>y)!==(y2>y)&&x<(x2-x1)*(y-y1)/(y2-y1)+x1)inside=!inside
   }return inside}
  const rings=loops.map(l=>({l,size:abs(l.reduce((s,[x,y],i)=>{let a=l[(i+1)%l.length];return s+x*a[1]-y*a[0]},0))})).sort((a,b)=>b.size-a.size)
  const g=[]
  for(let i=0;i<rings.length;i++){
    const a=rings[i]
    for(let j=i-1;j>=0;j--)if(rings[j].size>a.size&&encloses(rings[j].l,a.l[0])){a.parent=rings[j];break}
    a.level=a.parent?a.parent.level+1:0
  }
  for(let a of rings)if(!(a.level%2)){
    const points=[...a.l],holes=[]
    for(let b of rings)if(b.parent===a){holes.push(points.length);points.push(...b.l)}
    for(let n of earcut(points.flat(),holes))g.push(points[n])
  }
  glyphs[c]=g
 }
 let g=glyphs[c];if(n+g.length>399990)flush(tag,iswet)
 for(let q of g)v([x+s*q[0]*.01,y+s*q[1]*.01,z],t)
}
