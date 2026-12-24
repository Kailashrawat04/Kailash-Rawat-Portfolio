// A little programmer in a pressure suit. Surfaces are authored in a right handed space.
import {writeFileSync} from 'node:fs'
import {P,X,Y,Z,M,act,add,sub,cross,scale,unit} from '../math.mjs'
const {PI,sin,cos,abs}=Math,T=PI*2,O=[0,0,0],W=0,B=1,G=2,S=3,GLASS=4,CYAN=5,BLUE=6,LED=7,K=8,F=9,METAL=10,ORANGE=11
const V=[],I=[]
let trans=P(),id=0
function group(m,fn,g=id){const prev=trans,i=id;id=g;trans=M(trans,m);fn();id=i;trans=prev}
const at=(p,fn)=>group(P(...p),fn)
function surface(rows,n,mat){
  let base=V.length/8
  for(let j=0;j<rows.length;j++){
    for(let i=0;i<n;i++){
      let [p,norm]=rows[j](T*i/n,i)
      V.push(...act(trans,p),...unit(act(trans,norm,0)),mat,id)
      if(j){const a=base+(j-1)*n+i,b=base+(j-1)*n+(i+1)%n;I.push(a,b,b+n,a,b+n,a+n)}
    }
  }
}
const pow=(x,e)=>Math.sign(x)*abs(x)**e
function ell(p,sz,mat,e=1,f=e,n=24,h=14){
  const [a,b,c]=sz.map(x=>x/2)
  at(p,()=>surface(Array.from({length:h+1},(_,i)=>{
    let q=(i/h-.5)*PI,u=pow(cos(q),f),v=pow(sin(q),f)
    return t=>[[a*pow(cos(t),e)*u,b*pow(sin(t),e)*u,c*v],[pow(cos(t),2-e)*pow(cos(q),2-f)/a,pow(sin(t),2-e)*pow(cos(q),2-f)/b,pow(sin(q),2-f)/c]]
  }),n,mat))
}
const ball=(p,s,m)=>ell(p,[s,s,s],m,1,1,20,12)
function box(p,d,r,m,n=3){
  const [x,y,z]=d.map(q=>Math.max(.00001,q/2-r)),rows=[]
  for(let side of [-1,1]){
    const face=t=>[[0,0,(z+r)*side],[0,0,side]]
    if(side<0)rows.push(face)
    for(let i=0;i<=n;i++){
      let a=(i/n+(side<0?-1:0))*PI/2
      rows.push((_,k)=>{
        const j=Math.floor(k/(n+1)),b=(j+k%(n+1)/n)*PI/2
        const l=cos(a)*cos(b),u=cos(a)*sin(b)
        return [[(j===0||j===3?x:-x)+l*r,(j<2?y:-y)+u*r,side*z+r*sin(a)],[l,u,sin(a)]]
      })
    }
    if(side>0)rows.push(face)
  }
  at(p,()=>surface(rows,(n+1)*4,m))
}
function tube(p,r,h,m,b=.02,n=24){
 b=Math.min(b,h*.47,r*.8)
 const z=h/2
 const rows=[[0,-z,0,-1],[r-b,-z,0,-1],[r-.29*b,b*.29-z,.707,-.707],[r,b-z,1,0],[r,z-b,1,0],[r-.29*b,z-.29*b,.707,.707],[r-b,z,0,1],[0,z,0,1]]
 at(p,()=>surface(rows.map(([a,h,nz,v])=>t=>[[a*cos(t),a*sin(t),h],[nz*cos(t),nz*sin(t),v]]),n,m))
}
const cyl=(p,...v)=>group(M(P(...p),X(-PI/2)),()=>tube(O,...v))
function limb(A,B,fn){let v=sub(B,A),h=Math.hypot(...v),u=unit(v),x=unit(cross(u,[0,0,1])),z=cross(x,u);group([...x,0,...u,0,...z,0,...A,1],()=>fn(h))}
function hose(a,b,c,d){
 const pos=t=>add(add(scale(a,(1-t)**3),scale(b,3*t*(1-t)**2)),add(scale(c,3*t*t*(1-t)),scale(d,t**3)))
 let q=[0,0,1]
 surface(Array.from({length:22},(_,i)=>{
   const t=i/21,p=pos(t),z=unit(sub(pos(t+.001),pos(t-.001))),x=unit(cross(q,z)),y=cross(z,x);q=y
   return a=>{let n=add(scale(x,cos(a)),scale(y,sin(a)));return [add(p,scale(n,.05)),n]}
 }),12,METAL)
}
const head=M(P(0,1.135,.015),Z(.112),Y(-.04),X(-.035))
group(head,()=>{
 ell([0,.035,-.03],[2.46,2.1,2.12],W,.775,.81,80,46)
 box([0,.025,-1.07],[.98,.53,.107],.052,G)
 box([0,.025,-1.117],[.957,.509,.08],.039,W)
 for(let i=-2;i<=2;i++)box([i*.135,.04,-1.16],[.067,.26,.02],.009,K)
 // Helmet seal, chrome lip, dark gasket and smoked convex visor.
 ell([0,-.034,.37],[2.338,1.797,1.437],W,.805,.842,80,46)
 ell([0,-.034,.423],[2.254,1.677,1.441],S,.784,.84,80,38)
 ell([0,-.034,.48],[2.217,1.633,1.413],K,.785,.825,80,38)
 ell([0,-.034,.55],[2.142,1.55,1.371],METAL,.795,.834,80,38)
 ell([0,-.034,.64],[2.097,1.504,1.29],GLASS,.786,.858,108,60)
 for(let s of [-1,1]){
   group(M(P(s*.366,-.074,1.268),Y(s*.142)),()=>{
     ell(O,[.164,.434,.064],BLUE,.9,.95)
     ell([0,0,.013],[.143,.413,.068],CYAN,.88,.9)
     ell([0,0,.023],[.117,.391,.069],LED,.9,.92)
   },2)
   group(M(P(s*1.19,-.021,-.002),Y(s*PI/2)),()=>{
     for(const [z,r,h,m,b] of [[-.01,.479,.22,K,.046],[.072,.461,.163,METAL,.029],[.139,.446,.106,B,.024],[.187,.399,.112,W,.045],[.24,.295,.019,S,.009],[.254,.278,.05,B,.016],[.28,.214,.025,K,.01],[.296,.178,.024,CYAN,.009],[.301,.154,.032,B,.012]])tube([0,0,z],r,h,m,b,44)
     for(let i=0;i<3;i++)tube([.348*sin(i*T/3),.348*cos(i*T/3),.236],.022,.016,G,.004,10)
   })
   group(M(P(.756*s,-.81,.583),Z(.59*s),X(.745)),()=>{for(let i=-1;i<=1;i++)box([i*.07,0,0],[.043,.088,.055],.02,G,2)})
 }
},1)
// Life support pack
box([0,-.259,-.752],[1.611,1.723,.75],.175,G,5)
box([0,-.236,-.84],[1.609,1.588,.631],.134,W,5)
box([0,-.245,-1.132],[1.285,1.326,.242],.116,B,4)
box([0,-.244,-1.233],[1.16,1.206,.102],.05,W)
box([0,.044,-1.299],[.942,.45,.066],.03,K)
for(let i=0;i<5;i++)box([0,-.34-i*.08,-1.288],[.755,.038,.05],.016,METAL,2)
for(let i=-1;i<=1;i++)box([i*.238,.047,-1.342],[.166,.043,.044],.018,i===0?BLUE:CYAN)
for(let s of [-1,1]){
 for(const [y,r,h,m,b] of [[-.204,.208,1.263,B,.063],[-.204,.213,.673,W,.036],[-.703,.216,.078,G],[.298,.216,.078,G],[-.856,.179,.139,S],[-.927,.141,.092,K],[-.978,.095,.023,BLUE]])cyl([s*.809,y,-.863],r,h,m,b)
}
// Pressure suit, chest plate and webbing
ell([0,-.439,-.018],[1.475,1.48,1.163],F,.78,.78,40,24)
ell([0,-.197,0],[1.57,1.024,1.22],W,.71,.78,40,24)
for(const [y,r,h,m] of [[.216,.626,.252,K],[.144,.721,.133,S],[.12,.735,.114,B],[.078,.729,.062,G]])cyl([0,y,0],r,h,m,.023,48)
box([0,-.287,.556],[.932,.604,.22],.105,METAL,5)
box([0,-.285,.594],[.913,.568,.2],.096,W,5)
at([-.092,-.286,.696],()=>{
 group(Z(-.28),()=>box(O,[.055,.329,.025],.008,B))
 for(let s of [-1,1])for(let t of [-1,1])group(M(P(s*.169,t*.051),Z(s*t*.85)),()=>box(O,[.055,.176,.025],.008,B))
})
box([.277,-.287,.69],[.12,.35,.045],.022,G)
for(let i=0;i<3;i++)box([.277,-.19-.097*i,.712],[.061,.054,.019],.009,[CYAN,BLUE,ORANGE][i])
ell([0,-.841,0],[1.321,.32,1.069],K,.52,.72,36,20)
ell([0,-.83,.001],[1.356,.213,1.098],G,.44,.71,36,20)
box([0,-.82,.56],[.466,.223,.107],.045,S)
box([0,-.82,.606],[.351,.155,.079],.035,K)
box([0,-.82,.642],[.224,.056,.014],.006,CYAN)
for(let s of [-1,1]){
 group(M(P(.521*s,-.784,.407),Y(s*.52)),()=>{
   box(O,[.272,.309,.15],.054,W)
   tube([0,0,.096],.101,.08,K);tube([0,0,.129],.077,.043,S);tube([0,0,.165],.055,.078,B)
 })
 hose([s*.594,-.791,.559],[s*1.11,-.978,.306],[s*.875,-.9,-.564],[s*.7,-.65,-.65])
 group(M(P(s*.523,-.123,.522),Y(.47*s),Z(-s*.19)),()=>box(O,[.118,.32,.078],.03,B))
}
function glove(peace){
 box([0,.139,0],[.502,.393,.286],.125,W,5)
 box([0,.195,.116],[.428,.248,.089],.042,G)
 for(let j=0;j<4;j++){
   const i=j-1.5,up=peace&&j<2,a=peace?[.285,-.158,-.208,-.318][j]:-i*.169
   group(M(P(i*.119,.28,.007),Z(a),X(up?-.1:peace?.734:.30)),()=>{
     const l=[.25,.276,.218,.165][j]*(up?1.16:.89)
     ell([0,l/2-.012,0],[.13,l+.09,.147],W,.777,.799,16,10)
     cyl([0,l,0],.059,.074,K,.019,12)
     group(M(P(0,l,0),X(up?.14:peace?1.197:.56)),()=>{
       let k=[.206,.214,.171,.14][j]
       ell([0,k/2+.033,0],[.138,k+.074,.144],W,.798,.858,16,10)
       if(!up)ell([0,k+.022,.031],[.14,.147,.146],G,.87,.92,12,8)
     })
   })
 }
 group(M(P(-.185,.111,.058),Z(.79),X(.56)),()=>{
   ell([0,.097,0],[.187,.269,.178],W,.874,.834,16,8)
   ball([0,.193,0],.145,G)
   group(M(P(0,.204,0),X(.685),Z(peace?-1.82:-.67)),()=>ell([0,.103,0],[.16,.282,.178],W,.846,.848,16,10))
 })
}
for(let s of [-1,1]){
 const r=s===1,A=[s*.691,-.204,0],E=r?[1.292,-.518,.11]:[-1.239,-.495,.156],H=r?[1.884,.053,.45]:[-1.746,-.695,.479]
 ball(A,.566,G);ball(E,.444,G)
 limb(A,E,h=>{
   cyl([0,h*.5,0],.205,h,G)
   ell([0,h*.49,0],[.544,h*.886,.56],W,.82,.79)
   cyl([0,h*.646,0],.301,h*.174,B)
   cyl([0,h*.759,0],.293,h*.039,METAL)
 })
 group(P(),()=>{
   limb(E,H,h=>{
     cyl([0,h*.5,0],.205,h,G)
     ell([0,h*.405,0],[.542,h*.828,.56],W,.842,.765)
     for(let [y,r,t,m] of [[.696,.265,.19,B],[.798,.247,.094,S],[.874,.237,.119,K],[.902,.243,.041,BLUE]])cyl([0,h*y,0],r,h*t,m,.014,28)
   })
   group(r?M(P(...H),Z(-.323),Y(-.244),X(.149)):M(P(...H),Z(1.966),Y(1.105),X(.253)),()=>glove(r))
 },r?3:4)
 const hip=[s*.356,-.976,.016],knee=r?[.607,-1.615,-.049]:[-.608,-1.472,.581],foot=r?[.817,-2.005,-.488]:[-.674,-1.907,.928]
 group(P(),()=>{
   ball(hip,.557,G)
   limb(hip,knee,h=>{
    cyl([0,h*.436,0],.292,h*.835,K)
    ell([0,.475*h,0],[.673,h*.953,.698],W,.816,.73,32,16)
    cyl([0,h*.736,0],.353,.092,METAL)
    cyl([0,h*.685,0],.364,.062,B)
   })
   ball(knee,.564,G);ell(add(knee,[0,-.038,.159]),[.533,.442,.299],W,.743,.842,28,16)
   limb(knee,foot,h=>{
     cyl([0,h*.41,0],.218,h*.781,G)
     cyl([0,h*.535,0],.307,h*.504,B,.052,32)
     cyl([0,h*.746,0],.333,h*.218,S,.026,32)
   })
   group(M(P(...foot),Z(.181*s),Y(r?.313:-.252),X(r?.475:-.704)),()=>{
     box([0,.005,.118],[.721,.57,1.006],.2,W,6)
     box([0,-.174,.134],[.752,.163,1.012],.078,B,4)
     box([0,-.259,.128],[.766,.136,1.02],.065,G,4)
     box([0,-.317,.134],[.614,.06,.894],.028,K)
     for(let j=-2;j<=2;j++)for(let t of [-1,1])group(M(P(t*.154,-.355,.135+j*.166),Y(t*.263)),()=>box(O,[.287,.076,.095],.028,j===1?B:METAL,2))
     box([0,.115,.586],[.395,.133,.104],.045,G)
     box([0,.115,.627],[.268,.066,.077],.028,CYAN)
   })
 },r?6:5)
}
console.log(V.length/8,'vertices,',I.length/3,'triangles')
writeFileSync('art/suit.raw',Buffer.concat([new Uint32Array([V.length/8,I.length/3]),new Float32Array(V),new Uint32Array(I)].map(a=>Buffer.from(a.buffer))))
