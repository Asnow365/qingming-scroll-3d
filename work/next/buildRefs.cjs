const sharp=require('sharp'),fs=require('fs'),views=require('./details.json')
sharp.concurrency(1);sharp.cache(false)
async function run(){
 fs.mkdirSync('refs',{recursive:true})
 for(const {id,plate,name,rect} of views){
  const file=String(plate).padStart(2,'0')+' · '+name+'.jpg'
  const path='refs/render-'+id+'.jpg'
  const image=sharp('album/'+file).resize(1066)
  const jpeg=await image.jpeg(rect[2]<=1200?{quality:94,chromaSubsampling:'4:4:4'}:{quality:88}).toBuffer()
  if(fs.existsSync(path)&&fs.readFileSync(path).equals(jpeg))continue
  fs.writeFileSync(path+'.tmp',jpeg);fs.renameSync(path+'.tmp',path)
 }
}
run()
