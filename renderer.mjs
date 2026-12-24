import {X,Y,Z,P,M,around,act} from './math.mjs'
const h=M(P(0,1.135,.015),Z(.112),Y(-.04),X(-.035)),eyes=act(h,[0,-.074,1.268])
export function pose({yaw=0,pitch=0,roll=0,x=0,y=0,blink=1,wave=0,bob=0}={}){
 const m=M(P(.056,.169,0),Z(-.158+roll),X(.068+pitch),Y(-.286+yaw))
 const helmet=M(m,around([0,1.135,.015],Y(x),X(y),Z(.022*bob)))
 return [m,helmet,M(helmet,around(eyes,Z(.112),[1,0,0,0,0,blink,0,0,0,0,1,0,0,0,0,1],Z(-.112))),
   M(m,around([1.292,-.518,.11],Z(wave+.04*bob))),M(m,around([-1.239,-.495,.156],Z(-bob*.086))),
   M(m,around([-.356,-.976,.016],X(bob*.065))),M(m,around([.356,-.976,.016],X(-bob*.102)))]
}
export function unpack(buf){
 const d=new DataView(buf),n=d.getUint32(0,true),t=d.getUint32(4,true)
 if(!n||8+n*16+t*12!==buf.byteLength)throw Error('Invalid mesh length')
 let v=new Float32Array(n*9)
 for(let i=0,j=8;i<v.length;i+=9,j+=16){
   for(let k=0;k<6;k++)v[i+k]=d.getInt16(j+2*k,true)/(k<3?10000:30000)
   v[i+6]=d.getUint8(j+12);v[i+7]=d.getUint8(j+13);v[i+8]=.203+.797*d.getUint8(j+14)/255
 }
 return {n,v,idx:new Uint32Array(buf,8+16*n,t*3)}
}
export function webgl(gl,{v,idx},atlas){
 const prog=gl.createProgram()
 function shader(type,source){
  const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(prog,s);gl.deleteShader(s)
 }
 shader(gl.VERTEX_SHADER,`#version 300 es
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec3 surface;
 uniform mat4 joint[7];
 out vec2 tex;
 out float ao;
 void main(){
  mat4 m=joint[int(surface.y)];
  vec3 p=(m*vec4(pos,1.)).xyz;
  vec3 n=normalize(mat3(m)*normal);
  vec2 uv=n.xy*inversesqrt(1.+max(0.,n.z));
  tex=(vec2(mod(surface.x,4.),floor(surface.x*.25))*256.+vec2(128.)+uv*127.)/vec2(1024.,768.);
  ao=surface.z;
  gl_Position=vec4(.342*p.xy,-p.z*.215,1.-p.z/12.);
 }`)
 shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec2 tex;
 in float ao;
 uniform sampler2D atlas;
 out vec4 color;
 void main(){color=vec4(texture(atlas,tex).rgb*vec3(ao*ao,ao*mix(ao,1.,.18),ao),1.);}`)
 gl.linkProgram(prog)
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
 gl.useProgram(prog)
 const loc=gl.getUniformLocation(prog,'joint[0]')
 for(const [type,data] of [[gl.ARRAY_BUFFER,v],[gl.ELEMENT_ARRAY_BUFFER,idx]]){
   gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,data,gl.STATIC_DRAW)
 }
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE)
 return bones=>{
   gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(loc,false,bones.flat())
   gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_INT,0)
 }
}
// Software depth buffer for mobile in-app browsers without WebGL2.
export function software({v,n,idx},atlas){
 let Q=new Float32Array(n*6),depth
 return (bones,out,w)=>{
  if(!depth||depth.length!==w*w)depth=new Float32Array(w*w)
  depth.fill(-100);out.fill(0)
  for(let i=0,k=0;i<v.length;i+=9,k+=6){
    const m=bones[v[i+7]]
    let x=v[i],y=v[i+1],z=v[i+2]
    const X=x*m[0]+y*m[4]+z*m[8]+m[12],Y=x*m[1]+y*m[5]+z*m[9]+m[13],Z=x*m[2]+y*m[6]+z*m[10]+m[14]
    const s=.171*w/(1-Z/12)
    Q[k]=w*.5+X*s;Q[k+1]=w*.5-Y*s;Q[k+2]=Z
    x=v[i+3];y=v[i+4];z=v[i+5]
    const a=127/Math.sqrt(1+Math.max(0,x*m[2]+y*m[6]+z*m[10]))
    Q[k+3]=128+256*(v[i+6]%4)+(x*m[0]+y*m[4]+z*m[8])*a
    Q[k+4]=128+256*(v[i+6]>>2)+(x*m[1]+y*m[5]+z*m[9])*a
    Q[k+5]=v[i+8]
  }
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i]*6,b=idx[i+1]*6,c=idx[i+2]*6
    const x=Q[a],y=Q[a+1],bx=Q[b],by=Q[b+1],cx=Q[c],cy=Q[c+1]
    let dx=bx-x,dy=by-y,ex=cx-x,ey=cy-y
    const det=dx*ey-dy*ex
    if(det>=-.001)continue
    const l=Math.max(0,Math.ceil(Math.min(x,bx,cx))),r=Math.min(w-1,Math.max(x,bx,cx))
    const u=Math.max(0,Math.ceil(Math.min(y,by,cy))),d=Math.min(w-1,Math.max(y,by,cy))
    if(l>r||u>d)continue
    dx/=det;dy/=det;ex/=det;ey/=det
    for(let Y=u;Y<=d;Y++){
      let B=(l-x)*ey-(Y-y)*ex,C=(Y-y)*dx-(l-x)*dy
      for(let X=l,t=Y*w+l;X<=r;X++,t++,B+=ey,C-=dy){
        if(B<0||C<0||B+C>1.00001)continue
        const A=1-B-C,z=Q[a+2]*A+Q[b+2]*B+Q[c+2]*C
        if(depth[t]>=z)continue
        depth[t]=z
        const U=Q[a+3]*A+Q[b+3]*B+Q[c+3]*C,V=Q[a+4]*A+Q[b+4]*B+Q[c+4]*C
        const j=((V|0)*1024+(U|0))*4,ao=Q[a+5]*A+Q[b+5]*B+Q[c+5]*C
        out[4*t]=atlas[j]*ao*ao;out[4*t+1]=atlas[j+1]*ao*(.82*ao+.18);out[4*t+2]=atlas[j+2]*ao;out[4*t+3]=255
      }
    }
  }
 }
}
