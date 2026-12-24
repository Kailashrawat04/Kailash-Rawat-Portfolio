import {pose,unpack,webgl,software} from './renderer.mjs'
const $=s=>document.querySelector(s),clamp=(v,l,h)=>Math.min(h,Math.max(l,v))
const bot=$('#bot'),tip=$('.rotate-tip'),sky=$('#stars'),hero=$('.hero'),space=sky.getContext('2d')
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
let canvas=$('#astro'),move=!reduce.matches,drag=false,x0,y0,px,py,tx=0,ty=0,ax=0,ay=0,eyeX=0,eyeY=0,mx=0,my=0
let draw,gpu=false,visible=true,raf=0,prev=0,then=0,waved=-3000,dirty=true,scrolled=0
const stars=Array.from({length:115},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28])
function wake(){if(visible&&!document.hidden&&!raf)raf=requestAnimationFrame(tick)}
function setMotion(on){
 move=on;document.documentElement.classList.toggle('paused',!on)
 $('#motion').setAttribute('aria-pressed',String(move));$('#motion-text').textContent=on?'Motion on':'Motion off'
 dirty=true;wake();drawOrb(0)
}
$('#motion').onclick=()=>setMotion(!move)
reduce.onchange=()=>setMotion(!reduce.matches)
function resize(){
 sky.width=hero.clientWidth;sky.height=hero.clientHeight
 const w=Math.max(256,Math.min(gpu?1350:800,Math.round(bot.clientWidth*(gpu?Math.min(devicePixelRatio*1.35,2):1.25))))
 if(canvas.width!==w)canvas.width=canvas.height=w
 dirty=true;wake()
}
function tick(t){
 raf=0
 if(!visible||document.hidden)return
 let time=move?t*.001:0,bob=Math.sin(time*1.43)
 const a=move?1-Math.exp(-Math.min(60,t-prev)*.012):1
 ax+=(tx-ax)*a;ay+=(ty-ay)*a;eyeX+=((move?mx:0)*.14-eyeX)*a;eyeY+=((move?my:0)*.096-eyeY)*a
 const y=move?Math.min(scrollY,hero.offsetHeight):0
 const age=(t-waved)*.001,wave=age<1.32?Math.sin(age*14.3)*.204*Math.sin(age/1.32*Math.PI):0
 const busy=drag||Math.abs(tx-ax)+Math.abs(ty-ay)>.0006||age<1.32||Math.abs(scrolled-y)>2
 bot.style.translate=move?(3*Math.sin(time*.83)+mx*4)+'px '+(bob*8+my*3+y*.13)+'px':'0 0'
 if(dirty||busy||t-then>(gpu?21:75)){
   space.clearRect(0,0,sky.width,sky.height)
   for(const [u,v,r,w] of stars){
     const x=u*sky.width+mx*r*9,y=v*sky.height+my*r*9+Math.cos(w+time*.18)*6
     space.fillStyle='rgba(183,215,255,'+(r*.45+.24+Math.sin(time+w)*.18)+')'
     space.beginPath();space.arc(x,y,r*.85+.3,0,6.29);space.fill()
     if(r>.96){space.globalAlpha=.35;space.fillRect(x-3,y-.34,6,.68);space.fillRect(x-.34,y-3,.68,6);space.globalAlpha=1}
   }
   const blink=1-.91*Math.exp(-Math.pow(((time+1.58)%5.2-.32)/.073,2))
   if(draw){
    draw(pose({yaw:ax+y*.0024,pitch:ay,roll:move?.018*Math.cos(time)-y*.00033:0,x:eyeX,y:eyeY,blink,wave,bob}))
    bot.classList.add('ready')
   }
   dirty=false;scrolled=y;then=t
 }
 prev=t;if(move||busy)wake()
}
function action(){tip.style.opacity='0';dirty=true;wake()}
function wave(){if(move)waved=performance.now();else tx=ty=0;action()}
bot.onpointerdown=e=>{
 if(e.button!==0||drag)return
 drag=true;px=x0=e.clientX;py=y0=e.clientY;bot.setPointerCapture(e.pointerId);wake()
}
bot.onpointermove=e=>{
 if(!drag||!bot.hasPointerCapture(e.pointerId))return
 tx+=(e.clientX-px)*5.8/bot.clientWidth;ty=clamp(ty+(e.clientY-py)*2.45/bot.clientHeight,-1,.98)
 px=e.clientX;py=e.clientY
 if(Math.abs(px-x0)+Math.abs(py-y0)>5)action()
}
bot.onpointerup=()=>{if(drag&&Math.abs(px-x0)+Math.abs(py-y0)<6)wave();drag=false}
bot.onlostpointercapture=()=>drag=false
bot.ondblclick=()=>{tx=ty=0;action()}
bot.onkeydown=e=>{
 switch(e.key){
  case 'ArrowRight':tx+=.38;break
  case 'ArrowLeft':tx-=.38;break
  case 'ArrowUp':ty=Math.max(-1,ty-.2);break
  case 'ArrowDown':ty=Math.min(1,ty+.2);break
  case 'Home':tx=ty=0;break
  case 'Enter':case ' ':wave();break
  default:return
 }
 e.preventDefault();action()
}
hero.onpointermove=e=>{if(e.pointerType==='mouse'&&move){mx=clamp((e.clientX/innerWidth-.67)*2.1,-1,1);my=clamp((e.clientY/hero.clientHeight-.42)*2,-1,1)}}
hero.onpointerleave=()=>mx=my=0
new ResizeObserver(resize).observe(bot)
new IntersectionObserver(([v])=>{visible=v.isIntersecting;if(visible){dirty=true;wake()}}).observe(hero)
document.addEventListener('visibilitychange',wake)
async function init(){
 const im=new Image();im.src='./assets/material.webp'
 let [buf]=await Promise.all([fetch('./assets/astro.mesh').then(r=>r.arrayBuffer()),im.decode()])
 if(new Uint8Array(buf)[0]===31)buf=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const mesh=unpack(buf)
 function cpu(){
  gpu=false
  const next=canvas.cloneNode(false);canvas.replaceWith(next);canvas=next
  const tmp=document.createElement('canvas');tmp.width=im.width;tmp.height=im.height
  const c=tmp.getContext('2d');c.drawImage(im,0,0)
  const paint=software(mesh,c.getImageData(0,0,im.width,im.height).data),ctx=canvas.getContext('2d')
  let b
  draw=mat=>{
    if(!b||b.width!==canvas.width)b=ctx.createImageData(canvas.width,canvas.height)
    paint(mat,b.data,b.width);ctx.putImageData(b,0,0)
  }
  resize()
 }
 try{
  let gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
  if(!gl)return cpu()
  draw=webgl(gl,mesh,im);gpu=true;canvas.addEventListener('webglcontextlost',cpu,{once:true})
  resize()
 }catch{cpu()}
}
// Perspective-projected orbital paths and rotating points in the About section.
let orb=$('#orb'),o=orb.getContext('2d'),seen=false,oframe=0
const sphere=Array.from({length:1250},(_,i)=>{
 const y=1-2*(i+.5)/1250,r=Math.sqrt(1-y*y),a=i*2.399963
 return [Math.cos(a)*r,y,Math.sin(a)*r]
})
function drawOrb(t){
 cancelAnimationFrame(oframe)
 o.clearRect(0,0,860,344);o.save();o.translate(430,172);o.rotate(-.235)
 const arc=(a,z)=>{for(let i=0;i<4;i++){
  o.lineWidth=i===1?3:1.25;o.strokeStyle=['#376dd9','#80b3ff','#5083ea','#264387'][i]
  o.beginPath();o.ellipse(0,0,263+i*14,50+i*2,0,a,z);o.stroke()
 }}
 arc(Math.PI,Math.PI*2)
 const bg=o.createRadialGradient(-59,-68,4,0,0,147)
 bg.addColorStop(0,'#6aafff');bg.addColorStop(.36,'#1963ed');bg.addColorStop(.85,'#071844');bg.addColorStop(1,'#122b68')
 o.fillStyle=bg;o.shadowBlur=48;o.shadowColor='#175cfb99';o.beginPath();o.arc(0,0,140,0,Math.PI*2);o.fill();o.shadowBlur=0
 const u=Math.cos(t*.00022),v=Math.sin(t*.00022)
 for(let [x,y,z] of sphere){
   const Z=x*v+z*u;if(Z<0)continue
   o.fillStyle='rgba(191,231,255,'+(.18+.64*Z)+')';o.beginPath();o.arc((x*u-z*v)*139,y*139,1+1.15*Z,0,6.29);o.fill()
 }
 arc(0,Math.PI)
 const a=t*.00068+2.33
 if(Math.sin(a)>0||Math.abs(Math.cos(a))>.54){
  o.shadowBlur=22;o.shadowColor='#8deaff';o.fillStyle='#d7f4ff';o.beginPath();o.arc(Math.cos(a)*278,Math.sin(a)*52,7,0,6.29);o.fill()
 }
 o.restore()
 if(seen&&move)oframe=requestAnimationFrame(drawOrb)
}
new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;if(seen)drawOrb(0)}).observe(orb)
resize();setMotion(move)
init().catch(()=>{tip.style.display='none';bot.tabIndex=-1;bot.style.cursor='default'})
