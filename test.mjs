import {initial,move,losing} from './nim.mjs'
import assert from 'node:assert/strict'
const cache=new Map()
function win(a){
 const k=a.join()
 if(cache.has(k))return cache.get(k)
 let w=!a.some(Boolean)
 a.forEach((x,i)=>{for(let j=0;j<x;j++){
   const b=a.slice();b[i]=j
   if(!win(b))w=true
 }})
 cache.set(k,w)
 return w
}
assert.equal(win(initial),false)
for(const [key,w] of cache){
 const a=key.split(',').map(Number)
 assert.equal(losing(a),!w)
 if(!a.some(Boolean))continue
 const [i,n]=move(a)
 assert(n>0&&n<=a[i])
 a[i]-=n
 assert.equal(!win(a),w)
}
assert.equal(cache.size,384)
console.log('Verified',cache.size,'positions')
