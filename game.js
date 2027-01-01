import {periodProp,report} from './cinema.js'
import {makeArm} from './tailoring.js'
import {salon} from './salon.js'
import * as T from 'three'
import {initial,move} from './nim.mjs'
const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
const canvas=renderer.domElement
document.body.append(canvas)
const scene=new T.Scene(), camera=new T.PerspectiveCamera(44.6,1,.1,60)
const table=new T.Group()
scene.add(table)
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
 renderer.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight
 camera.updateProjectionMatrix()
 camera.projectionMatrix.elements[9]=.25
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
 table.scale.x=Math.min(1,camera.aspect*1.23)
}
onresize=resize;resize()
function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return map
}
function mesh(parent,geo,mat,x,y,z){
 const m=new T.Mesh(geo,mat);parent.add(m);m.position.set(x,y,z);return m
}
function plane(parent,w,h,mat,x,y,z){
 const m=mesh(parent,new T.PlaneGeometry(w,h),mat,x,y,z);m.rotation.x=-Math.PI/2;return m
}
const cloth=texture(2048,1024,(g,w,h)=>{
 const grad=g.createRadialGradient(910,380,0,1024,460,735)
 grad.addColorStop(0,'#545454');grad.addColorStop(.7,'#212121');grad.addColorStop(1,'#090909')
 g.fillStyle=grad;g.fillRect(0,0,w,h)
 const pixels=g.getImageData(0,0,w,h)
 for(let i=0;i<pixels.data.length;i+=4){
 const v=(Math.random()-.5)*23
 for(let j=0;j<3;j++)pixels.data[i+j]+=v
 }
 g.putImageData(pixels,0,0)
 for(let d of [18,24,32]){
 g.strokeStyle='#aaa9';g.lineWidth=d===24?3:1
 g.beginPath();g.roundRect(430+d,d,1188-d*2,890-d*2,90);g.stroke()
 }
 for(let x of [510,1538])for(let y of [78,812]){
 g.save();g.translate(x,y)
 for(let i=0;i<12;i++){g.rotate(Math.PI/6);g.beginPath();g.ellipse(13,0,18,5,0,0,7);g.stroke()}
 g.restore()
 }
})
cloth.repeat.x=8.64/14.7;cloth.offset.x=(1-cloth.repeat.x)/2
plane(table,8.64,9.5,new T.MeshStandardMaterial({map:cloth,roughness:.98}),0,0,1.35).receiveShadow=true
mesh(table,new T.BoxGeometry(9.4,.32,9.78),new T.MeshStandardMaterial({color:0x141414}),0,-.18,1.21)
const wood=texture(1024,64,(g,w,h)=>{
 g.fillStyle='#181818';g.fillRect(0,0,w,h)
 for(let i=0;i<500;i++){g.fillStyle='rgba(210,210,210,'+Math.random()*.07+')';g.fillRect(Math.random()*w,Math.random()*h,Math.random()*260,1)}
 g.fillStyle='#999';g.fillRect(0,5,w,2);g.fillRect(0,53,w,1)
})
plane(table,9.43,.35,new T.MeshBasicMaterial({map:wood}),0,0,-3.57)
for(const s of [-1,1]){
 const rail=plane(table,9.5,.43,new T.MeshStandardMaterial({map:wood,roughness:.42}),s*4.49,.016,1.35)
 rail.rotateZ(Math.PI/2)
}
const grain=texture(192,192,(g,w,h)=>{
 const pixels=g.createImageData(w,h)
 for(let i=0;i<pixels.data.length;i+=4){
 pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=Math.random()*255
 pixels.data[i+3]=255
 }
 g.putImageData(pixels,0,0)
})
document.body.style.setProperty('--grain','url('+grain.image.toDataURL()+')')
const paper=texture(256,370,(g,w,h)=>{
 g.fillStyle='#e3e3e3';g.beginPath();g.roundRect(0,0,w,h,14);g.fill()
 g.strokeStyle='#333';g.fillStyle='#222'
 for(let d of [12,16,25])g.strokeRect(d,d,w-2*d,h-2*d)
 g.translate(128,185)
 for(let i=0;i<48;i++){
 g.rotate(Math.PI/24);g.beginPath();g.ellipse(0,43,24,52,0,0,7);g.stroke()
 }
 g.beginPath();g.arc(0,0,45,0,7);g.fill()
 g.fillStyle='#eee';g.font='64px Georgia';g.textAlign='center';g.fillText('♠',0,21)
 for(let i=0;i<2;i++){g.rotate(Math.PI);g.fillStyle='#222';g.font='36px Georgia';g.fillText('♦',-80,-120);g.fillText('♦',80,-120)}
})
const shadow=texture(128,180,g=>{g.shadowColor='black';g.shadowBlur=10;g.fillRect(10,10,108,160)})
const cards=[]
initial.forEach((count,row)=>{
 for(let i=0;i<count;i++){
 const x=(i-row)*.98,z=-2.35+row*1.44
 const m=plane(table,.79,1.14,new T.MeshStandardMaterial({map:paper,alphaTest:.5,roughness:1}),x,.018,z)
 m.receiveShadow=true;m.castShadow=true
 m.rotation.order='YXZ';m.rotation.y=(Math.random()-.5)*.035
 const s=plane(table,.97,1.34,new T.MeshBasicMaterial({map:shadow,transparent:true,opacity:.67,depthWrite:false}),x+.04,.005,z+.025)
 cards.push({row,x,z,m,s})
 }
})
const light=new T.DirectionalLight(0xffffff,2.54);light.position.set(-6,7,1.6);scene.add(light,new T.AmbientLight(0xffffff,.235))
const V=T.Vector3
const white=0xdadada,black=0x101010,skin=0x777777
const load=id=>{
 const map=new T.TextureLoader().load(document.getElementById(id).src)
 map.colorSpace=T.SRGBColorSpace
 return map
}
salon(scene,load('gallery'))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
light.castShadow=true
Object.assign(light.shadow.camera,{left:-6,right:6,top:7,bottom:-5,near:.1,far:25})
light.shadow.mapSize.set(1536,1536)
light.shadow.normalBias=.012
light.shadow.bias=-.00018
const rim=new T.DirectionalLight(white,.92)
rim.position.set(2,4,-6);scene.add(rim)
function joint(parent,x=0,y=0,z=0){
 const j=new T.Bone();parent.add(j);j.position.set(x,y,z);return j
}
function oval(parent,color,x,y,z,a,b,c){
 const m=mesh(parent,new T.SphereGeometry(1,24,16),new T.MeshStandardMaterial({color,roughness:.72}),x,y,z)
 m.scale.set(a,b,c);m.castShadow=true;return m
}
function panel(parent,color,vertices){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals()
 return mesh(parent,geo,new T.MeshStandardMaterial({color,side:T.DoubleSide}),0,0,0)
}
const spine=joint(table,0,-.65,-4.42),chest=joint(spine,0,2.25,0)
// Tailored shoulder line, chest and waist in the torso's local coordinates.
const jacket=new T.PlaneGeometry(1,1,128,48)
const attr=jacket.attributes
for(let i=0;i<attr.position.count;i++){
 const az=(attr.uv.getX(i)*2-1)*Math.PI,x=Math.sin(az),y=1-attr.uv.getY(i),u=Math.abs(x)
 const seam=.54-.34*Math.pow(u,1.25)-.28*u**10-.48*Math.max(0,-Math.cos(az))
 const width=1.57-.33*y+.05*Math.sin(y*6)
 attr.position.setXYZ(i,width*x,seam-(seam+2.25)*y,(.49+.15*Math.sin(y*3.14))*Math.cos(az)+.028*Math.cos(x*12))
 if(Math.cos(az)<-.01)attr.uv.setXY(i,.081,.71-y*.5)
 else attr.uv.setXY(i,.5+x*.455,1-y-(1-y)*(.14*u+.04*u**10))
}
// Stitch the front and back over the shoulder line.
const seams=Array.from(jacket.index.array)
for(let i=0;i<64;i++){
 const left=(96+i)%128,right=96-i
 seams.push(left,right,right-1,left,right-1,(left+1)%128)
}
jacket.addGroup(0,jacket.index.count,0)
jacket.addGroup(jacket.index.count,seams.length-jacket.index.count,1)
jacket.setIndex(seams)
jacket.computeVertexNormals()
const coat=mesh(chest,jacket,new T.MeshStandardMaterial({roughness:.77,emissive:0x747474,emissiveMap:load('suit'),map:load('suit'),color:0xc8c8c8,side:T.DoubleSide}),0,0,0)
coat.material=[coat.material,new T.MeshStandardMaterial({color:0x101010,side:T.DoubleSide,roughness:.82,bumpMap:grain,bumpScale:.003})]
coat.castShadow=true
oval(chest,0x101010,0,-.53,-.035,1.4,.67,.33)
oval(chest,0x535353,0,.44,.06,.338,.405,.341)
const neck=joint(chest,0,.43,.08)
// Horizontal skull sections, with projected portrait coordinates and raised facial features.
const profile=[[0,0],[.01,.117],[.02,.17],[.04,.227],[.13,.32],[.24,.37],[.36,.38],[.42,.35],[.5,.34],[.62,.30],[.64,.253],[.76,.22],[.86,.147],[.92,.075],[.93,0]]
const pos=[],uv=[],idx=[]
for(let j=0;j<=93;j++){
 const t=j/100,k=Math.max(1,profile.findIndex(r=>r[0]>=t))
 const [u,r]=profile[k-1],[v,q]=profile[k]
 const w=r+(q-r)*(t-u)/(v-u)
 for(let i=0;i<=80;i++){
 const theta=(i/40-1)*Math.PI,x=w*Math.sin(theta),front=Math.cos(theta)
 const cheek=.035*Math.exp(-(((Math.abs(x)-.166)/.09)**2+((t-.54)/.073)**2))
 const orbit=.046*Math.exp(-(((Math.abs(x)-.133)/.075)**2+((t-.44)/.041)**2))
 const nose=.123*Math.exp(-((x/.054)**2+((t-.56)/.10)**2))
 pos.push(x*1.89,1.76*(.93-t),front*(.27+.39*Math.sin(t*3.25))*Math.min(1,Math.sqrt(t*20))+(front>0?nose+cheek-orbit:0))
 uv.push(.5+x,1-Math.max(.017,t))
 const n=j*81+i
 if(i&&j)idx.push(n-82,n-81,n,n-82,n,n-1)
 }
}
const skull=new T.BufferGeometry()
skull.setAttribute('position',new T.Float32BufferAttribute(pos,3))
skull.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
skull.setIndex(idx)
skull.computeVertexNormals()
const faceMap=load('face')
const portrait=new T.MeshStandardMaterial({map:faceMap,side:T.DoubleSide,roughness:.84,emissiveMap:faceMap,emissive:0x838383})
neck.scale.set(.858,.877,.913)
neck.position.set(0,.475,.183)
const blink={value:0},gaze={value:0}
portrait.onBeforeCompile=shader=>{
 shader.uniforms.closure=blink;shader.uniforms.gaze=gaze
 shader.fragmentShader='uniform float closure,gaze;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
  vec2 uv=vMapUv;
  float d=(abs(uv.x-.504)-.127)/.079;
  float edge=.556+.015*d*d;
  float mask=(1.-smoothstep(.75,1.,abs(d)))*(1.-smoothstep(.015,.042,abs(uv.y-edge)));
  float lid=edge-.018+closure*.043;
  float cover=mask*smoothstep(lid-.005,lid+.002,uv.y)*closure;
  vec4 col=texture2D(map,uv-vec2(.002,.010)*mask*gaze);
  vec4 skinTone=texture2D(map,vec2(uv.x,edge+.033+(uv.y-edge)*.33));
  vec4 skin= mix(col,skinTone*(.38+.62*smoothstep(lid,lid+.012,uv.y)),cover);
  float key=1.14-.56*smoothstep(.423,.60,uv.x-.06*(uv.y-.5));
  skin.rgb*=key;
  diffuseColor*=skin;
 `).replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=skin.rgb;')
}
mesh(neck,skull,portrait,0,0,0).castShadow=true
let nextBlink=3200
function idle(t){
 if(t>nextBlink+245)nextBlink=t+3650+Math.random()*6700
 const glance=(t+1600)%15500
 gaze.value=smooth((glance-5100)/550)*(1-smooth((glance-7900)/850))
 const dt=t-nextBlink
 blink.value=smooth(dt/82)*(1-smooth((dt-94)/148))
 const breath=Math.sin(t*.00129+.23*Math.sin(t*.00049))
 chest.position.y=2.25+.021*breath
 coat.scale.z=1+.027*breath
 neck.rotation.z=.016*Math.sin(t*.00072)+.011*Math.sin(t*.00031)
}
oval(table,0x121212,0,.50,-5.24,1.89,1.72,.36)
for(const s of [-1,1]){
 oval(table,0x353535,s*1.73,.49,-5.14,.104,1.66,.14)
 oval(table,0x484848,s*1.73,2.06,-5.14,.139,.196,.14)
}
const arms=[-1,1].map(s=>makeArm(chest,table,s,grain))
function pose(t,amount=0,first=null,p=0,finale=null){
 const side=first?.x>0?1:-1
 const depth=first?(first.z+2.35)/4.32:0
 const lean=amount*(.12+depth*.51)
 spine.rotation.x=.046+lean+.007*Math.sin(t*.0015)
 spine.rotation.z=.026+.015*Math.sin(t*.00063)-side*amount*.16
 neck.rotation.x=.083-lean*.83-.147*gaze.value*(1-amount)+.014*Math.sin(t*.0011)
 neck.rotation.y=(1-gaze.value)*.052*Math.sin(t*.00049)+amount*(first?.x||0)*.09
 for(const {s,shoulder,solve} of arms){
 const a=s===side?amount:0
 let yaw=-s*.65*(1-a),hold=0
 const W=new V(s*1.79,.196,-3.12+s*.09)
 if(first&&s===side){
 W.lerp(new V(first.x,.194,first.z-.73),a)
 W.y+=(p?.085:.45)*Math.sin(a*Math.PI)+.13*Math.sin(p*Math.PI)
 }
 if(finale&&s<0){
  const {draw,lift,grip}=finale
  hold=grip
  W.lerp(new V(-2.04,-.91,-4.56),draw)
  W.y=.196+.14*Math.sin(draw*Math.PI)-1.106*smooth((draw-.68)/.32)
  W.lerp(new V(-1.08,1.21,-2.19),lift)
  W.y+=.28*Math.sin(lift*Math.PI)
  W.z=-4.56+2.37*smooth((lift-.44)/.56)
  yaw=yaw*(1-draw)-.24*draw+.52*lift
  prop.visible=draw>.99
  prop.position.copy(W).add(new V(.215,.04,.399))
  prop.rotation.set(-.10-.21*lift,1.07-.79*lift,.04,'YXZ')
 }
 shoulder.position.z=.31*a+s*.073*(1-a)
 chest.updateMatrix()
 const S=shoulder.position.clone().applyMatrix4(chest.matrix)
 spine.updateMatrix();S.applyMatrix4(spine.matrix)
 const d=W.clone().sub(S),len=d.length();d.normalize()
 const pole=new V(s*(.58+.68*a),-1.35,-1.31)
 pole.addScaledVector(d,-pole.dot(d)).normalize()
 const E=S.clone().lerp(W,.5).addScaledVector(pole,Math.sqrt(Math.max(.015,1.88**2-len**2/4)))
 E.lerp(new V(s*1.91,.34,-4.17+s*.17),1-a)
 if(finale&&s<0){E.y+=finale.lift*.24;E.z+=finale.lift*.84}
 E.y=Math.max(.34,E.y)
 const inv=spine.quaternion.clone().invert()
 solve(S,E,W,inv,yaw,a,p,t,hold)
 }
}

// The organ has a separate bus so the original effects retain their gain.
let organBus,scoreLevel,steps,secondStep,repeatScore
function stopAudio(){
 clearInterval(steps);clearTimeout(secondStep);clearTimeout(repeatScore)
 if(audio)audio.close()
 audio=null;organBus=null;scoreLevel=null
}
document.addEventListener('visibilitychange',()=>{
 if(audio)document.hidden?audio.suspend():audio.resume()
})
async function startScore(context){
 const bytes=Uint8Array.from(atob(document.getElementById('organ').textContent),c=>c.charCodeAt(0))
 const track=await context.decodeAudioData(bytes.buffer)
 if(context!==audio||ending)return
 const duck=context.createGain()
 organBus=duck
 duck.connect(scoreLevel)
 function play(){
  const source=context.createBufferSource(),level=context.createGain()
  source.buffer=track
  source.connect(level).connect(duck)
  const now=context.currentTime
  for(const [at,gain] of [[0,0],[3,1.1],[16,.88],[21,.5],[24,.17],[36,.13],[40,.012],[44,.01],[48,.17],[54,0]]){
   level.gain.linearRampToValueAtTime(gain,now+at)
  }
  source.onended=()=>{if(context===audio&&!ending)repeatScore=setTimeout(play,8000+Math.random()*12000)}
  source.start(now,11,55)
 }
 play()
}
let audio,noise
function initAudio(opening=false){
 if(!window.AudioContext)return
 if(!audio){
 audio=new AudioContext()
 scoreLevel=audio.createGain();scoreLevel.connect(audio.destination)
 if(!opening)startScore(audio).catch(console.error)

 noise=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate)
 const data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 const echo=audio.createConvolver(),ir=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate)
 const d=ir.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**4
 echo.buffer=ir;echo.connect(audio.destination);audio.hall=echo
 steps=setInterval(()=>{if(!document.hidden){sound(true);secondStep=setTimeout(()=>sound(true),790)}},12800)
 }
}
function sound(step=false){
 if(!audio)return
 if(organBus){
 const volume=organBus.gain,now=audio.currentTime
 volume.cancelScheduledValues(now)
 volume.setTargetAtTime(.46,now,.035)
 volume.setTargetAtTime(1,now+.35,.52)
 }
 const src=audio.createBufferSource(),gain=audio.createGain(),filter=audio.createBiquadFilter()
 src.buffer=noise;filter.type='bandpass';filter.frequency.value=step?125:1700
 src.connect(filter).connect(gain);gain.connect(audio.destination);gain.connect(audio.hall)
 const t=audio.currentTime
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(step?.09:.042,t+.035)
 gain.gain.exponentialRampToValueAtTime(.0001,t+(step?.6:.31))
 src.start(t,Math.random());src.stop(t+.7)
}
const $=id=>document.getElementById(id)
const action=$('take'),caption=$('line'),cover=$('black'),again=$('again')
const prop=periodProp(table),pointer=new T.Vector2(),ray=new T.Raycaster()
const poster=$('poster')
let replaying=false
let phase,chosen,hover,animation,look,focus,ending,entered
function setPhase(value){
 phase=value
 canvas.dataset.phase=value
 canvas.setAttribute('aria-busy',String(!['invite','you','end'].includes(value)))
}
function prompt(){
 action.hidden=!chosen.length
 action.textContent='TAKE '+chosen.length+'  ·  ENTER'
}
function restart(title=false){
 stopAudio()
 setPhase(title?'title':'invite')
 animation=null;chosen=[];hover=null;ending=null;entered=0
 look=0;focus=.58;pointer.set(0,0);nextBlink=performance.now()+3200
 poster.hidden=!title;poster.getAnimations().forEach(a=>a.cancel())
 prop.visible=false;cover.style.opacity=title?1:0;again.hidden=true
 canvas.style.cursor='default'
 caption.parentElement.hidden=title
 caption.parentElement.inert=title
 $('answers').hidden=title;caption.parentElement.classList.add('open')
 caption.textContent=title?'':'“You may begin.”'
 for(const c of cards){
  c.out=false;c.s.visible=c.m.visible=true;c.m.position.set(c.x,.018,c.z)
  c.m.material.color.setScalar(.88)
 }
 prompt()
}
function choose(human){
 if(replaying||phase!=='invite')return
 initAudio()
 $('answers').hidden=true;caption.textContent=''
 caption.parentElement.classList.remove('open')
 entered=performance.now()
 if(human){setPhase('you');prompt()}
 else computerMove(initial)
}
$('first').onclick=()=>choose(true)
$('second').onclick=()=>choose(false)
again.onclick=()=>restart()
async function commence(){
 if(phase!=='title')return
 setPhase('opening')
 initAudio(true)
 const footer=caption.parentElement
 await poster.animate([{opacity:1},{opacity:0}],{duration:1900,easing:'ease-in-out'}).finished
 poster.hidden=true
 $('replay').textContent='Rejouer'
 $('replay').setAttribute('aria-label','Rejouer — Play again')
 if(audio){
  await startScore(audio).catch(console.error)
  const now=audio.currentTime,volume=scoreLevel.gain
  volume.setValueAtTime(1,now+2.15)
  volume.linearRampToValueAtTime(0,now+3.15)
 }
 await cover.animate([{opacity:1},{opacity:0}],{duration:3200,easing:'ease-in-out'}).finished
 cover.style.opacity=0
 await new Promise(resolve=>setTimeout(resolve,1250))
 if(audio)scoreLevel.gain.linearRampToValueAtTime(1,audio.currentTime+1.6)
 caption.textContent='“You may begin.”'
 $('answers').hidden=false
 footer.hidden=false
 footer.inert=false
 footer.animate([{opacity:0},{opacity:1}],{duration:850,easing:'ease-out'})
 setPhase('invite')
}
async function replay(){
 if(replaying||phase!=='end')return
 if(ending.victory){restart();return}
 replaying=true
 const opacity=getComputedStyle(poster).opacity
 await poster.animate([{opacity},{opacity:0}],{duration:950,easing:'ease-in',fill:'forwards'}).finished
 restart()
 cover.style.opacity=1
 caption.parentElement.inert=true
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
 await cover.animate([{opacity:1},{opacity:0}],{duration:1600,easing:'ease-in-out'}).finished
 cover.style.opacity=0
 caption.parentElement.inert=false
 replaying=false
}
$('replay').onclick=()=>phase==='title'?commence():replay()
function computerMove(rows){
 const [r,n]=move(rows)
 collect(cards.filter(c=>!c.out&&c.row===r).slice(0,n),true)
}
function curtain(victory,t){
 setPhase(victory?'silence':'draw')
 ending={victory,start:t,cut:false,initialGaze:gaze.value}
 clearInterval(steps);clearTimeout(secondStep);clearTimeout(repeatScore)
 if(victory&&scoreLevel){
  const now=audio.currentTime
  scoreLevel.gain.setValueAtTime(1,now)
  scoreLevel.gain.linearRampToValueAtTime(0,now+5.2)
 }
}
function endingFrame(t){
 const {victory,start,initialGaze}=ending
 const elapsed=(t-start)/1000
 const draw=victory?0:smooth((elapsed-2.45)/1.62)
 const lift=victory?0:smooth((elapsed-4.24)/2.06)
 const grip=smooth((elapsed-3.88)/.38)*draw
 gaze.value=initialGaze+(1-initialGaze)*smooth((elapsed-(victory?1.35:.6))/1.92)
 blink.value=0
 pose(start,0,null,0,{draw,lift,grip})
 if(victory){
  cover.style.opacity=smooth((elapsed-7.6)/2.6)
 }else if(elapsed>=6.56&&!ending.cut){
  ending.cut=true
  if(scoreLevel)scoreLevel.gain.setValueAtTime(0,audio.currentTime)
  cover.style.opacity=1
  report(audio,noise)
 }
 if(elapsed>=(victory?12:9.6)){
  setPhase('end')
  if(victory)again.hidden=false
  else{
   poster.hidden=false
   poster.animate([{opacity:0},{opacity:1}],{duration:3100,easing:'ease-in-out'})
  }
 }
}
restart(true)

function pick(e){
 pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
 ray.setFromCamera(pointer,camera)
 const hit=ray.intersectObjects(cards.filter(c=>!c.out).map(c=>c.m))[0]
 return cards.find(c=>c.m===hit?.object)
}
canvas.onpointermove=e=>{
 if(phase!=='you')return
 hover=pick(e);canvas.style.cursor=hover?'pointer':'default'
}
canvas.onclick=e=>{
 if(phase!=='you')return
 const c=pick(e)
 if(!c)return
 sound()
 if(chosen[0]?.row!==c.row)chosen=[]
 chosen=chosen.includes(c)?chosen.filter(v=>v!==c):[...chosen,c]
 prompt()
}
function collect(list,computer){ canvas.setAttribute("aria-busy","true")
 setPhase(computer?'him':'slide');hover=null;canvas.style.cursor='default'
 caption.textContent=''
 action.hidden=true

 animation={list,computer,start:performance.now(),played:false}
}
action.onclick=()=>{
 if(phase==='you'&&chosen.length){sound();collect(chosen,false)}
}
onkeydown=e=>{
 if(replaying||phase==='opening')return
 if(phase==='title'){if(e.key==='Enter'){e.preventDefault();commence()}return}
 if(e.key==='Enter'&&phase==='end'){e.preventDefault();replay();return}
 if(e.key==='Enter'&&!action.hidden){e.preventDefault();action.click()}
 if(e.key==='Escape'&&phase==='you'){chosen=[];prompt()}
 if(e.key.toLowerCase()==='r')phase==='end'?replay():restart()
}
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function animate(t){
 const {list,computer,start}=animation
 const elapsed=t-start
 const first=list[0]
 const p=smooth((elapsed-(computer?1400:0))/(computer?1120:650))
 const a=smooth((elapsed-400)/1000)
 const target=first.z-.36
 if(computer){
 if(list.length===cards.filter(c=>!c.out).length)gaze.value*=1-smooth(elapsed/850)
 pose(t,a*(1-p),first,p)
 if(p&&!animation.played){sound();animation.played=true}
 }
 list.forEach((c,i)=>{
 const v=computer?smooth((elapsed-1400)/420):p
 c.m.position.set(c.x+(first.x-c.x)*v+(computer?((first.x>0?1.79:-1.79)-first.x)*p:0),.02+i*.008+.13*Math.sin(Math.PI*p),c.z+((computer?-2.53:4.8)-c.z)*p)
 c.s.visible=false
 })
 if(p<1)return

 list.forEach(c=>{c.out=true;c.m.visible=false})
 chosen=[];animation=null
 const rows=initial.map((_,r)=>cards.filter(c=>!c.out&&c.row===r).length)
 if(!rows.some(Boolean))curtain(computer,t)
 else if(computer){setPhase('you');prompt()}
 else computerMove(rows)
}
renderer.setAnimationLoop(t=>{
 if(phase==='end'||phase==='title')return
 if(ending)endingFrame(t)
 else{
  idle(t)
  if(phase==='invite'||phase==='opening')gaze.value=1
  if(!animation?.computer)pose(t)
  if(animation)animate(t)
 }
 for(const c of cards){
 if(c.out||animation?.list.includes(c))continue
 const sel=chosen.includes(c)
 c.m.position.y+=((sel?.23:hover===c?.105:.018)-c.m.position.y)*.23
 c.m.material.color.setScalar(sel?1.45:hover===c?1.22:.88)
 }
 const conversation=(phase==='invite'||phase==='opening') ? .58 : .58*(1-smooth((t-entered)/1100))
 focus=ending?smooth((t-ending.start)/2450):conversation
 camera.zoom=1+focus*.56
 camera.updateProjectionMatrix()
 camera.projectionMatrix.elements[9]=.25+focus*.91
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
 look+=((phase==='him'?-.09:pointer.x*.07)-look)*.04
 camera.position.set(look+.024*Math.sin(t*.00073),5.58+.013*Math.sin(t*.0013),8.03+.018*Math.cos(t*.00092))
 camera.lookAt(0,.067+.009*Math.sin(t*.00129),0)
 renderer.render(scene,camera)
})

