// Sample the virtual studio lights into a normal-indexed atlas.
import{writeFileSync} from 'node:fs'
const {abs,min,max,sqrt,exp}=Math
const cut=x=>min(1,max(0,x)),sq=x=>x*x,g=(x,w)=>exp(-sq(x/w))
const rect=(x,y,w,h)=>exp(-sq(sq(x/w))-sq(sq(y/h)))
const paints=[
 [[67,79,108],[158,161,146],38,.46],[[0,12,91],[6,69,177],60,.68],
 [[10,13,24],[44,47,55],38,.27],[[52,63,89],[141,149,155],81,.9],
 null,null,null,null,[[2,3,7],[15,19,28],45,.21],[[66,81,120],[165,165,142],18,.14],
 [[26,35,56],[84,86,91],70,.69],[[163,30,1],[97,85,12],33,.32]]
function light(id,x,y,z){
 if(id===5)return[38,193,255]
 if(id===6)return[16,98,255]
 if(id===7)return[167,246,255]
 const rim=(1-z)**2.32,r= cut(x*.862+y*.373-z*.296)**4.5,t=cut(y*.922-x*.352-z*.221)**6,l=cut(-x*.995+y*.033-z*.081)**5,b=cut(-y*.93+x*.37-z*.11)**4
 const sx=2*x*z,sy=2*y*z,sz=2*z*z-1
 if(id===4){
   let v=sy+sx*.25-.113*sx*sx,strip=sz>-.03?1:exp(-sq(sz+.03)*10)
   const sp=rect(x+.439-.28*y,y-.444+.182*x,.279,.054)*.61+g(x+.388-.28*y,.331)*g(y-.439+.195*x,.093)*.17+rect(x+.518-.27*y,y-.356+.179*x,.175,.012)*.29
   const back=g(v+.583,.13)*strip,horizon=g(v+.579,.013)*strip,mid=g(y-.393-.11*x,.37)*g(x+.49,.78)
   const re=x>0?g(sx-.837,.07)*g(sy-.29,.53)*g(sz+.44,.5):0
   const f=rim*.58+t*1.34+l*.16+r*1.11
   return[3+14*mid+37*f+sp*243+15*re+3*back+5*horizon,6+23*mid+89*f+sp*244+69*re+10*back+12*horizon,15+37*mid+230*f+sp*244+231*re+39*back+38*horizon+b*60]
 }
 const [ambient,sun,rough,gloss]=paints[id],key=cut((x*-.533+y*.737+z*.414+.29)/1.29)**.8
 const side=cut(x*.912+y*.133+z*.381),white=id===0||id===9,metal=id===3||id===10
 const shine=gloss*237*(cut(x*-.414+y*.471+z*.778)**rough*.75+cut(-x*.487+y*.816+z*.301)**22*.58+rect(x+.49,y-.48+.23*x,.291,.072)*.41)
 const sky=cut(.52*y+z*.49-.11*x+.28)
 const cool=r*2+b*1.57+rim*.43+l*.42+side**3*.24,edge=(t*.77+l*.19+r*.36+rim*.24)*(white?1:.68)+.048*sky
 const line=metal?(g(sy+sx*.31-.226,.151)*.82+g(sy+sx*.2+.617,.128)*.56)*77:0
 return ambient.map((v,k)=>v+sun[k]*key+edge*[185,181,170][k]+cool*[7,72,173][k]+shine+(white?20:metal?11:0)*sky+line+(k===2?side*10:0))
}
let buffer=new Uint8ClampedArray(1024*768*4)
for(let i=0;i<1024*768;i++){
 let x=i%1024,y=i>>10,u=(x%256-127.5)/127,v=(y%256-127.5)/127,r=Math.max(1,Math.hypot(u,v))
 u/=r;v/=r
 const z=max(0,1-u*u-v*v),k=sqrt(z+1)
 buffer.set([...light(Math.floor(y/256)*4+Math.floor(x/256),u*k,v*k,z),255],i*4)
}
writeFileSync('art/atlas.raw',buffer)
