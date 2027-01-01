import * as T from 'three'
// Project the original salon plate into a recessed arcade, side walls and parquet.
export function salon(scene,map){
 const hall=new T.PlaneGeometry(1,1,320,112)
 const pos=hall.attributes.position,uv=hall.attributes.uv
 const eye=new T.Vector3(0,5.5,8.04),dir=new T.Vector3(),point=new T.Vector3()
 const rgb=[]
 for(let i=0;i<pos.count;i++){
  const u=uv.getX(i),v=uv.getY(i),x=Math.abs(u-.5)
  // Match the seated horizon of the plate.
  dir.set((u-.5)*36,-6.18+(v-.5)*11.47,-22.04-(v-.5)*8.02)
  const recessed=1-T.MathUtils.smoothstep(x,.06,.087)
  const pilaster=Math.exp(-(((x-.112)/.018)**2))+Math.exp(-(((x-.278)/.016)**2))
  const depth=22.04+recessed*7-1.35*pilaster
  const distance=Math.min(depth/-dir.z,13.9/Math.abs(dir.x),dir.y<0?11/-dir.y:100)
  point.copy(eye).addScaledVector(dir,distance)
  if(v<.18){
   const z=(.18-v)*65
   point.z+=z;point.y=-5.5;point.x*=1+z*.17
  }
  pos.setXYZ(i,point.x,point.y,point.z)
  if(x>.45)point.x*=1+(x-.45)*13
  const exposure=(.31+.06*(.5-u))*(.035+.965*T.MathUtils.smoothstep(v,.158,.34))
  rgb.push(exposure,exposure,exposure)
 }
 hall.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const mat=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 r=vec2(.00066,.0016);
   vec4 blur=texture2D(map,vMapUv)*.28;
   blur+=.18*(texture2D(map,vMapUv+r)+texture2D(map,vMapUv-r)+texture2D(map,vMapUv+vec2(-r.x,r.y))+texture2D(map,vMapUv+vec2(r.x,-r.y)));
   diffuseColor*=blur;
  `)
 }
 const room=new T.Mesh(hall,mat)
 scene.add(room)
 const floor=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshStandardMaterial({color:0x090909,roughness:.45}))
 floor.rotation.x=-Math.PI/2;floor.position.y=-5.51;floor.receiveShadow=true;scene.add(floor)
 return room
}
