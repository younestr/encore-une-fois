export const initial=[1,3,5,7]
export function losing(a){
 return a.every(n=>n<=1)?a.reduce((x,y)=>x+y,0)%2===1:a.reduce((x,y)=>x^y,0)===0
}
export function move(a){
 let fallback
 for(let i=0;i<4;i++)for(let n=1;n<=a[i];n++){
   const b=a.slice();b[i]-=n
   fallback??=[i,n]
   if(losing(b))return [i,n]
 }
 return fallback
}
