// The three public crossings follow the plank profiles in the scene.
export const scale=10, W=478*scale+1,H=122*scale+1,cx=(W-1)/2,cz=(H-1)/2
export const uCoord=x=>Math.round(x*scale)+cx,vCoord=z=>Math.round(z*scale)+cz
export const index=(x,z)=>uCoord(x)+vCoord(z)*W
export const worldX=i=>(i%W-cx)/scale,worldZ=i=>(Math.floor(i/W)-cz)/scale
export const C=Math.cos(-.32),S=Math.sin(-.32)
export function planks(x,z){
 if(Math.abs(x)<11&&Math.abs(z)<21){
  let u=C*x-S*z,v=S*x+C*z
  if(Math.abs(u)<=4.29&&Math.abs(v)<=19.01)return .12+5.95*(1-(v/19)**2)
 }
 if(Math.abs(x+119)<=6.4&&Math.abs(z)<=4.22)return .06+.26*(1-((x+119)/6.36)**2)
 if(Math.abs(x-189)<=5.47&&Math.abs(z-2.721)<=1.54)return .058+.792*(1-((x-189)/5.47)**2)**2
 return 0
}
