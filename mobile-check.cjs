const {chromium}=require('playwright-core')
;(async()=>{
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:390,height:800}})
await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
for(const [width,height] of [[390,800],[800,800],[1080,450],[360,800],[1000,640]]){
 await p.setViewportSize({width,height})
 const ok=await p.locator('#poster').evaluate(e=>{
  const b=e.getBoundingClientRect()
  return b.width===innerWidth&&b.height===innerHeight&&[...e.querySelectorAll('text,button')].every(el=>{
   const r=el.getBoundingClientRect()
   return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight
  })
 })
 if(!ok)throw Error('Clipped '+width)
 await p.screenshot({path:'poster-'+width+'.jpg'})
}
}finally{await b.close()}
})()

