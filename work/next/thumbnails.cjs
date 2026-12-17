// Match the web cover to the sixth plate and derive the overview from the finished orthographic scroll.
const sharp=require('sharp'),fs=require('fs')
sharp.concurrency(1);sharp.cache(false)
async function thumb(source,target,w,q){
 const tmp=target+'.next.jpg'
 await sharp(source).resize(w).jpeg({quality:q,chromaSubsampling:'4:4:4'}).toFile(tmp)
 fs.renameSync(tmp,target)
}
async function build(){
 await thumb('album/06 · 虹桥.jpg','opening.jpg',2240,96)
 await thumb('Qingming-32K.jpg','full.jpg',8000,94)
}
build().catch(err=>{console.error(err);process.exitCode=1})
