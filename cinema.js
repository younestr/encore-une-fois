import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// A silent prop, only present in the closing shot.
export function periodProp(root){
 const prop=new T.Group()
 const metal=new T.MeshStandardMaterial({color:0x343434,metalness:.46,roughness:.31})
 const grip=new T.MeshStandardMaterial({color:0x151515,roughness:.73})
 function part(geometry,material,x,y,z){
  const item=new T.Mesh(geometry,material)
  item.position.set(x,y,z);item.castShadow=true;prop.add(item)
  return item
 }
 const box=(w,h,d,x,y,z,m=metal)=>part(new RoundedBoxGeometry(w,h,d,2,.025),m,x,y,z)
 box(.195,.205,1.26,0,.31,.32)
 box(.165,.102,.93,0,.17,.17)
 box(.19,.58,.305,0,-.074,-.052,grip).rotation.x=.24
 box(.2,.044,.31,0,-.35,-.12)
 box(.04,.046,.065,0,.434,.86)
 box(.173,.052,.08,0,.432,-.23)
 for(let i=0;i<7;i++)box(.204,.155,.014,0,.31,-.235+i*.033,grip)
 const hole=part(new T.RingGeometry(.048,.078,32),metal,0,.316,.958)
 part(new T.CircleGeometry(.049,32),new T.MeshBasicMaterial({color:0x010101}),0,.316,.957)
 const loop=part(new T.TorusGeometry(.145,.017,8,28),metal,0,-.004,.212)
 loop.rotation.y=Math.PI/2
 prop.visible=false;root.add(prop)
 return prop
}

// One filtered impulse with a short low-frequency body and the room's existing reverb.
export function report(ctx,noise){
 if(!ctx)return
 const now=ctx.currentTime,level=ctx.createGain(),low=ctx.createBiquadFilter()
 level.connect(ctx.destination)
 const send=ctx.createGain();send.gain.value=.36;level.connect(send).connect(ctx.hall)
 const crack=ctx.createBufferSource()
 crack.buffer=noise
 low.frequency.setValueAtTime(6500,now)
 low.frequency.exponentialRampToValueAtTime(210,now+.135)
 crack.connect(low).connect(level)
 level.gain.setValueAtTime(.30,now)
 level.gain.exponentialRampToValueAtTime(.001,now+.31)
 crack.start(now);crack.stop(now+.32)
 const thud=ctx.createOscillator()
 thud.frequency.setValueAtTime(156,now)
 thud.frequency.exponentialRampToValueAtTime(52,now+.13)
 thud.connect(level);thud.start(now);thud.stop(now+.18)
}
