const sharp=require('sharp'),fs=require('fs')
sharp.cache(false);sharp.concurrency(1)
const boxes=[
 ['caravan',36050,573,1010,510],
 ['ford',35804,701,1140,576],
 ['spring',30394,167,950,480],
 ['riders',29857,1166,1000,506],
]
async function run(){
 for(let [name,left,top,width,height] of boxes){
  const path='refs/'+name+'.jpg'
  if(!fs.existsSync(path)){
   fs.mkdirSync('refs',{recursive:true})
   await sharp('../qing.jpg').extract({left,top,width,height}).jpeg({quality:97,chromaSubsampling:'4:4:4'}).toFile(path)
  }
 }
}run()
