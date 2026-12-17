const esbuild=require('esbuild'),fs=require('fs')
let model=fs.readFileSync('model.js','utf8').replace("from './chars.json'","from '../../chars.json'")
for(let [needle,id] of [['beam(heel,tip',7],['for(let i of [-1,1]){\n   if(i<0)dockRope([-1.454',8],['// Planked hatch',0],['dockRope(end,grip',9],['beam(grip,[0,1.87',0]]){
 if(!model.includes(needle))throw Error(needle)
 model=model.replace(needle,'kind='+id+';'+needle)
}
fs.writeFileSync('demo/cache/set.js',model)
esbuild.buildSync({entryPoints:['demo/shot.js'],bundle:true,platform:'node',outfile:'demo/cache/shot.cjs'})
