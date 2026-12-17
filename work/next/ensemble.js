// Rebuild the editable ensemble using the same costume generators as figures.html.
import {writeFileSync} from 'node:fs'
import {world} from './tests/portraits/sample.js'
import {traveller} from './traveller.js'
import {castGLB} from './cast.js'
const poses=[]
const add=(name,angle,{pos,col,n=pos.length/3})=>poses.push({name,angle,pos,col,n})
add('青衣剑客',.57,traveller().pose({x:0,y:0,z:0,dir:0,time:.33,look:-.09}))
add('阿娘',-.41,traveller().pose({x:0,y:0,z:0,dir:0,time:.8,family:1,wave:1}))
const extras=[['持扇仕女',.32],['书生',-.38],['绛衫女',.51],['挑夫',-1.01],['童子',.21],['守卫',-.35]]
world((_,pos,col)=>add(...extras.shift(),{pos,col}))
if(poses.length!==8)throw Error('Incomplete cast')
castGLB(poses).arrayBuffer().then(buf=>writeFileSync('Figures.glb',new Uint8Array(buf)))
