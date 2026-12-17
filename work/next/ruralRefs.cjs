// Source rectangles use the full-resolution scroll, with (0,0) at top left.
const sharp=require('sharp'),fs=require('fs'),views=require('./details.json')
sharp.cache(false);sharp.concurrency(1)
async function run(){
 fs.mkdirSync('refs',{recursive:true})
 const input='../qing.jpg',info=await sharp(input).metadata()
 if(info.width!==38414||info.height!==1800) throw Error('Unexpected source scroll')
 // Decode the 69 MP scroll once and read only the rows needed for each inset.
 const data=await sharp(input).removeAlpha().toColourspace('srgb').raw().toBuffer()
 for(const {id,rect:[left,top,width,height]} of views){
  const path='refs/'+id+'.jpg'
  const tile=Buffer.allocUnsafe(width*height*3)
  for(let y=0;y<height;y++){
   const p=((y+top)*info.width+left)*3
   data.copy(tile,y*width*3,p,p+width*3)
  }
  let image=sharp(tile,{raw:{width,height,channels:3}})
  if(width>1200)image=image.resize(1152).jpeg({quality:91})
  else image=image.jpeg({quality:97,chromaSubsampling:'4:4:4'})
  const jpeg=await image.toBuffer()
  if(fs.existsSync(path)&&fs.readFileSync(path).equals(jpeg))continue
  fs.writeFileSync(path+'.tmp',jpeg);fs.renameSync(path+'.tmp',path)
 }
}
run()
