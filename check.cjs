const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const {move,initial}=await import('./nim.mjs')
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1000,height:640}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e);console.error(e)})
 p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
 await p.addInitScript(()=>{
  window.cues=[]
  const gain=AudioContext.prototype.createGain
  AudioContext.prototype.createGain=function(...args){
   const node=gain.apply(this,args)
   if(!this.master){this.master=node;window.score=node.gain}
   return node
  }
  for(const [obj,key,label] of [[AudioBufferSourceNode,'start','buffer'],[OscillatorNode,'start','shot'],[AudioContext,'close','reset'],[AudioParam,'linearRampToValueAtTime','fade'],[AudioParam,'setValueAtTime','cut']]){
   const original=obj.prototype[key]
   obj.prototype[key]=function(...args){
    if((label==='fade'||label==='cut')?this===window.score&&args[0]===0:label==='buffer'?this.buffer.duration>60:label==='fade'?args[0]===0&&args[1]>4:label==='cut'?args[0]===0:true)window.cues.push(label)
    return original.apply(this,args)
   }
  }
 })
 await p.goto(process.env.GAME_URL||require('url').pathToFileURL(require('path').resolve('index.html')).href)
 const wait=phase=>p.waitForSelector('canvas[data-phase="'+phase+'"]',{timeout:19000})
 const shot=name=>p.screenshot({path:name+'.jpg'})
 await wait('title')
 assert.equal(await p.innerText('#replay'),'Commencer')
 assert.equal(await p.locator('footer').isVisible(),false)
 assert.equal(await p.innerText('#version'),'v'+require('./package.json').version)
 assert(await p.locator('#version').isVisible())
 assert(await p.evaluate(()=>Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)))
 await shot('title')
 await p.click('#replay')
 await wait('opening')
 await p.waitForFunction(()=>window.cues.includes('buffer'))
 assert.equal(await p.locator('footer').isVisible(),false)
 await wait('invite');await p.waitForTimeout(900);await shot('invitation')
 for(const human of [true,false]){
  const rows=initial.slice(),offset=[0,0,0,0]
  await wait('invite')
  if(!human)await p.evaluate(()=>window.cues=[])
  await p.click(human?'#first':'#second')
  const cpu=()=>{const [i,n]=move(rows);rows[i]-=n;offset[i]+=n}
  if(!human)cpu()
  await p.waitForTimeout(1500)
  if(human)await shot('preview')
  while(rows.some(Boolean)){
   await wait('you')
   const last=rows.findLastIndex(Boolean)
   const [r,n]=human?[last,rows[last]]:move(rows)
   for(let i=offset[r];i<offset[r]+n;i++)await p.mouse.click(500+(i-r)*[64,71,80,93][r],[313,366,430,512][r])
   assert.match(await p.innerText('#take'),new RegExp('TAKE '+n))
   await p.keyboard.press('Enter')
   offset[r]+=n;rows[r]-=n
   if(rows.some(Boolean))cpu()
  }
  await wait(human?'draw':'silence')
  console.log('closing',human)
  await p.waitForTimeout(human?5570:4850)
  assert(!(await p.locator('#version').isVisible()))
  await shot(human?'draw':'gaze')
  await p.waitForTimeout(human?1400:4200)
  console.log('curtain',await p.locator('#black').evaluate(e=>e.style.opacity))
  await wait('end')
  assert.equal(await p.locator('#black').evaluate(e=>e.style.opacity),'1')
  assert.equal(await p.locator('#poster').isVisible(),human)
  await p.waitForTimeout(human?3400:2100)
  if(human)assert.equal(await p.innerText('#replay'),'Rejouer')
  await shot(human?'poster-preview':'encore')
  await p.click(human?'#replay':'#again')
  await wait('invite')
  await p.waitForFunction(()=>!document.querySelector('footer').inert)
  const cues=await p.evaluate(()=>window.cues)
  console.log(cues)
  assert.equal(cues.filter(v=>v==='shot').length,+human);assert(cues.includes(human?'cut':'fade'))
  assert(cues.includes('buffer')&&cues.includes('reset'))
  assert.equal(await p.locator('#black').evaluate(e=>e.style.opacity),'0')
 }
 await p.click('#second');await wait('him');await p.keyboard.press('r');await wait('invite')
 assert.equal(errors.length,0)
 console.log('Both matches and resets passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
