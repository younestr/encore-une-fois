import * as T from 'three'
import anatomy from './hand.json'
const V=T.Vector3
const ease=T.MathUtils.smoothstep
function hand(parent,side,grain){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(anatomy.points,3))
 geo.setIndex(anatomy.indices);geo.computeVertexNormals()
 const bones=[new T.Bone()],joints=[],weights=[],colors=[]
 const paths=anatomy.digits.map(path=>path.map(p=>new V(...p)))
 const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.64,bumpMap:grain,bumpScale:.0015})
 const body=new T.SkinnedMesh(geo,skin)
 body.add(bones[0])
 for(const path of paths){
  let prev=bones[0]
  for(let i=0;i<3;i++){
   const b=new T.Bone()
   b.position.copy(path[i])
   if(i)b.position.sub(path[i-1])
   prev.add(b);bones.push(b);prev=b
  }
  const nail=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshStandardMaterial({color:0x797979,roughness:.43}))
  nail.position.copy(path[3]).sub(path[2]).multiplyScalar(.87)
  nail.position.y+=path===paths[4]?.048:.039
  nail.scale.set(.032,.008,.048);nail.rotation.x=.29;nail.receiveShadow=true;prev.add(nail)
 }
 const p=new V(),closest=new V(),segment=new T.Line3(),uv=[]
 for(let i=0;i<geo.attributes.position.count;i++){
  p.fromBufferAttribute(geo.attributes.position,i)
  let distance=Infinity,index=0,f=0
  paths.forEach((path,d)=>{
   for(let k=0;k<3;k++){
    segment.set(path[k],path[k+1])
    segment.closestPointToPoint(p,true,closest)
    const r=p.distanceToSquared(closest)
    if(r<distance){
     distance=r;index=d*3+k+1
     f=segment.closestPointToPointParameter(p,false)
    }
   }
  })
  const w=ease(f,-.34,.34)
  joints.push(index%3===1?0:index-1,index,0,0)
  weights.push(1-w,w,0,0)
  const tint=(.097+.106*ease(p.y,-.12,.09))*(1+.055*Math.sin(267*p.z+12*p.x))
  colors.push(tint,tint,tint)
  uv.push(p.x+.5,p.z)
 }
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 body.bind(new T.Skeleton(bones))
 body.scale.x=side;body.castShadow=true;body.receiveShadow=true
 parent.add(body)
 return (reach,returning,time,grip)=>{
  for(let i=1;i<bones.length;i++){
   const digit=Math.floor((i-1)/3),joint=(i-1)%3
   bones[i].rotation.x=(.042+.009*digit+.008*Math.sin(time*.001+digit))*(1-reach)+.055*returning+grip*(digit===4?.18:digit===0?.16:joint===1?1.17:.63)
   if(!joint)bones[i].rotation.y=reach*(1.5-digit)*.043
  }
 }
}

// A continuous fabric surface follows the two limb bones through the elbow.
function sleeve(root,grain){
 const rings=42,steps=32
 const geo=new T.PlaneGeometry(1,1,steps,rings)
 const pos=geo.attributes.position
 const cloth=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x151515,roughness:.73,bumpMap:grain,bumpScale:.004,side:T.DoubleSide}))
 cloth.frustumCulled=false;cloth.castShadow=true;cloth.receiveShadow=true
 const cuff=new T.Mesh(new T.CylinderGeometry(.162,.187,.185,32),new T.MeshStandardMaterial({color:0xbdbdbd}))
 cuff.castShadow=true
 root.add(cloth,cuff)
 const normal=new V(),radial=new V(),lateral=new V(),point=new V(),up=new V(0,1,0)
 return (S,E,W)=>{
  const a=E.clone().sub(S).normalize(),b=W.clone().sub(E).normalize()
  cuff.position.copy(W).addScaledVector(b,-.088)
  cuff.quaternion.setFromUnitVectors(up,b)
  const curve=new T.CatmullRomCurve3([S.clone().addScaledVector(a,-.28),S,E.clone().addScaledVector(a,-.29),E,E.clone().addScaledVector(b,.29),W.clone().addScaledVector(b,-.168)])
  radial.set(1,0,0)
  for(let j=0;j<=rings;j++){
   const t=j/rings
   const h=t<.14?t/.14*.2:t<.43?.2+(t-.14)*.2/.29:t<.57?.4+(t-.43)*.4/.14:.8+(t-.57)*.2/.43
   curve.getPoint(h,point);curve.getTangent(h,normal)
   lateral.crossVectors(normal,radial).normalize()
   radial.crossVectors(lateral,normal).normalize()
   const radius=(.392-.185*t)*Math.sqrt(1-Math.max(0,1-t/.15)**2)
   for(let i=0;i<=steps;i++){
    const angle=i*Math.PI*2/steps
    const fold=Math.exp(-((t-.51)**2)/.012)
    const r=radius*(1+.027*Math.sin(angle*6+t*4)+fold*.083*Math.cos(109*t+3*Math.cos(angle*2)))
    const x=r*Math.cos(angle),y=r*Math.sin(angle)
    pos.setXYZ(j*(steps+1)+i,...['x','y','z'].map(k=>point[k]+radial[k]*x+lateral[k]*y))
   }
  }
  pos.needsUpdate=true;geo.computeVertexNormals()
 }
}
export function makeArm(chest,root,s,grain){
 const shoulder=new T.Bone(),elbow=new T.Bone(),wrist=new T.Bone()
 chest.add(shoulder);shoulder.add(elbow);elbow.add(wrist)
 shoulder.position.set(s*1.29,-.14,0)
 const flex=hand(wrist,s,grain),drape=sleeve(root,grain)
 return {s,shoulder,solve(S,E,W,inv,yaw,amount,p,t,grip=0){
  elbow.position.copy(E).sub(S).applyQuaternion(inv)
  wrist.position.copy(W).sub(E).applyQuaternion(inv)
  wrist.quaternion.copy(inv).multiply(new T.Quaternion().setFromEuler(new T.Euler(.024,yaw,s*.08*(1-amount)+grip*1.48)))
  flex(amount,amount*p,t,grip);drape(S,E,W)
 }}
}
