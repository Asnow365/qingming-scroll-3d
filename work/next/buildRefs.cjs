const sharp=require('sharp')
sharp.concurrency(1);sharp.cache(false)
async function run(){
 for(const [file,out] of [['19 · 驮队','caravan'],['20 · 系舟','ford'],['02 · 踏青','spring'],['03 · 行旅','riders']]){
   await sharp('album/'+file+'.jpg').resize(1066).jpeg({quality:94,chromaSubsampling:'4:4:4'}).toFile('refs/render-'+out+'.jpg')
 }
}
run()
