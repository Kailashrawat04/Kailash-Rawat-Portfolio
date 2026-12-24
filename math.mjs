export const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),scale=(a,s)=>a.map(x=>x*s),unit=a=>scale(a,1/(Math.hypot(...a)||1))
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export function mul(a,b){let c=[];for(let n=0;n<16;n++){let i=n%4,j=n-i;c[n]=a[i]*b[j]+a[i+4]*b[j+1]+a[i+8]*b[j+2]+a[i+12]*b[j+3]}return c}
const {cos:c,sin:s}=Math
export const M=(...ms)=>ms.reduce(mul),P=(x=0,y=0,z=0)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]
export const X=a=>[1,0,0,0,0,c(a),s(a),0,0,-s(a),c(a),0,0,0,0,1]
export const Y=a=>[c(a),0,-s(a),0,0,1,0,0,s(a),0,c(a),0,0,0,0,1]
export const Z=a=>[c(a),s(a),0,0,-s(a),c(a),0,0,0,0,1,0,0,0,0,1]
export const around=(p,...m)=>M(P(...p),...m,P(...scale(p,-1)))
export const act=(m,[x,y,z],t=1)=>[0,1,2].map(i=>m[i]*x+m[i+4]*y+m[i+8]*z+m[i+12]*t)
