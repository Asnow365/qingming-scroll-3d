// Run with node qa/player.mjs from work/next.
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {AnimationMixer,Box3} from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const data=readFileSync('Traveller.glb')
const {scene,animations}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
assert.equal(animations.length,4)
const m=scene.children[0]
for (const clip of animations) {
 const mixer=new AnimationMixer(scene)
 mixer.clipAction(clip).play()
 let before=0
 for (let step=0;step<4;step++) {
  mixer.update(clip.duration/4)
  const b=new Box3().setFromObject(m,true)
  assert.ok(b.min.y>-.09&&b.max.y>1.75&&b.max.y<2.08&&b.max.x<1&&b.min.x> -1)
  const v=m.morphTargetInfluences
  assert.ok(Math.abs(v.reduce((x,y)=>x+y,0)-1)<.001)
  let index=v.findIndex(x=>x>.9)
  assert.notEqual(index,before);before=index
 }
 mixer.stopAllAction()
 console.log(clip.name,clip.duration.toFixed(3),'s')
}
