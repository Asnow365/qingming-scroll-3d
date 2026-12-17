const sharp=require("sharp"),fs=require('fs')
const matchGrain=require('./paper.cjs')
sharp.cache(false);sharp.concurrency(1)
async function run(){
 fs.mkdirSync('tests',{recursive:true})
 let inputs=[]
 for(let i=0;i<20;i++){
 let src='tiles/'+String(i).padStart(2,'0')+'.jpg'
 const {width,height}=await sharp(src).metadata()
 if(width!==3500||height!==3692)throw Error('bad tile '+i)
 const output=src+'.raw.png'
 const rgb=await sharp(src).extract({left:150,top:150,width:3200,height:3392}).removeAlpha().raw().toBuffer()
 await sharp(matchGrain(rgb,i,150,150,3200),{raw:{width:3200,height:3392,channels:3}}).png({compressionLevel:1}).toFile(output)
 inputs.push({input:output,left:i%10*3200,top:(i<10?0:3392)})
 }
 const result=await sharp({create:{width:32000,height:6784,channels:3,background:'#f7edd9'},limitInputPixels:false}).composite(inputs).jpeg({quality:94,chromaSubsampling:'4:4:4'}).toFile('Qingming-32K.jpg')
 console.log(result)
 await sharp('Qingming-32K.jpg').resize(1550).jpeg({quality:95}).toFile('tests/print.jpg')
 await sharp('Qingming-32K.jpg').extract({left:15400,top:2920,width:1200,height:700}).jpeg({quality:92}).toFile('tests/seam.jpg')
 for (let t of inputs)fs.unlinkSync(t.input)
}
run()
