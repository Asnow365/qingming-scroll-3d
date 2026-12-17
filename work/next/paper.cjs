// Postprocess tiles before the one final JPEG encode. The renderer's paper grain
// depends on local gl_FragCoord. Undo just that additive term, then reapply it
// in a single coordinate system across all 20 views. Occlusion, shading, depth,
// and every vertex remain intact. There is no interpolation across geometry.
const f=Math.fround,fract=x=>x-Math.floor(x)
const k=f(52.982),a=f(.06711056),b=f(.00583715)
const grain=255*.023
function matchGrain(rgb,tile,left,top,w) {
 const dx=(tile%10)*3200,dy=Math.floor(tile/10)*3392
 const h=rgb.length/(w*3)
 if(!Number.isInteger(h)||tile<0||tile>=20)throw Error('Invalid RGB crop or tile')
 const xLocal=new Float32Array(w),xScroll=new Float64Array(w)
 for(let i=0;i<w;i++){
  xLocal[i]=(i+left+.5)*a
  xScroll[i]=(i+left+dx+.5)*.06711056
 }
 for(let j=0,t=0;j<h;j++){
  const yLocal=f((3691.5-j-top)*b)
  const yScroll=(3691.5-j-top-dy)*.00583715
  for(let i=0;i<w;i++,t+=3){
   // The source is single precision (GLSL). Use double precision for the longer span.
   const local=fract(f(k*fract(f(xLocal[i]+yLocal))))
   const common=fract(52.982*fract(xScroll[i]+yScroll))
   const shift=Math.round((common-local)*grain)
   rgb[t]=Math.max(0,Math.min(255,rgb[t]+shift))
   rgb[t+1]=Math.max(0,Math.min(255,rgb[t+1]+shift))
   rgb[t+2]=Math.max(0,Math.min(255,rgb[t+2]+shift))
  }
 }
 return rgb
}
module.exports=matchGrain
