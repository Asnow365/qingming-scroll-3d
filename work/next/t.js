import {world} from './model.js'
console.time('build')
import fs from 'node:fs'
let groups={},points=[]
const stats=world((name,P,C,U,W)=>{
 if(P.length%9||C.length*3!==P.length*4||!P.every(isFinite)||Math.abs(P[0])>800)throw Error("坐标或三角面异常 / "+name)
 groups[name]=(groups[name]||0)+P.length/9
},null,points)
if(points.length!==4||!points.flat().every(Number.isFinite))throw Error('桨位异常')
fs.writeFileSync('oars.json',JSON.stringify(points))
console.log({groups,stats})
console.timeEnd('build')
