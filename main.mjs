const $=s=>document.querySelector(s)
const header=$('header'),menu=$('.menu'),links=[...document.querySelectorAll('nav a')],sections=links.map(a=>$(a.hash))
function track(){
 header.classList.toggle('solid',scrollY>32)
 let i=sections.findLastIndex(s=>s.getBoundingClientRect().top<=innerHeight*.38)
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)i=sections.length-1
 links.forEach((a,k)=>{if(k===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
track();addEventListener('scroll',track,{passive:true});addEventListener('resize',track)
function expand(open){
 header.classList.toggle('expanded',open);menu.setAttribute('aria-expanded',String(open))
 menu.setAttribute('aria-label',(open?'Close':'Open')+' navigation')
}
menu.onclick=()=>expand(!header.classList.contains('expanded'))
addEventListener('click',e=>{if(!menu.contains(e.target))expand(false)})
addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('expanded')){expand(false);menu.focus()}})
let timeout
$('#copy-email').onclick=async()=>{
 const address=$('.email a').textContent,notice=$('#notice')
 let ok=false
 try{await navigator.clipboard.writeText(address);ok=true}catch{
  const inp=document.createElement('textarea');inp.value=address;inp.style.position='fixed';document.body.append(inp);inp.select()
  try{ok=document.execCommand('copy')}catch{}inp.remove()
 }
 notice.textContent=ok?'Email copied':'Select the address to copy it'
 clearTimeout(timeout);timeout=setTimeout(()=>notice.textContent='',2500)
}
const projects=[
 ['VenueVerse','Compare the view from a cinema, cricket or concert seat before booking. I linked each seat on a map to an eye-level 3D camera.',['React','Three.js','React Three Fiber','SQLite'],
  'What will I see from my seat?',
  'The flat map makes it easy to compare prices. To show the actual angle of the view, I use the same seat coordinates to place a camera in 3D. A visitor can switch seats without losing their place in the booking flow.',
  'The reservation API checks every seat in a group together. If one is already held, it leaves the others available. Otherwise, the group has five minutes to confirm a demo ticket.'],
 ['Finance Copilot','Track expenses, set budgets and ask questions about spending in rupees. I built a dashboard and an assistant that calculates answers from the user’s ledger.',['TypeScript','React','Express','PostgreSQL'],
  'How much did I spend this month?',
  'That question gets tricky when a transfer between two accounts looks like an expense. I kept transfers out of cash flow and used integer paise to keep balances precise.',
  'Clerk handles sign-in, and the API checks who owns each account. An optional AI classifier receives approved keywords to identify the question. The local rules can answer supported questions without an AI service.','AI-Finance-Copilot'],
 ['DevConnector','A network for developers to share posts and show their experience, education and GitHub repositories on one profile.',['React','Redux','Express','MongoDB'],
  'What has this developer built?',
  'I wanted code samples to sit alongside a developer’s experience. Each profile brings together education and work history stored in MongoDB with repository information from the GitHub API.',
  'I used Redux to keep profile and feed changes in sync in React. Express checks a JSON Web Token before accepting changes to protected account details.','Devconnector'],
 ['Tasky','A task manager with separate views for admins and team members. Assign work, set priorities and follow progress as deadlines approach.',['React','Node.js','MongoDB'],
  'What should I work on next?',
  'An admin needs to see how a whole team is doing. A team member needs to know what’s due next. I made separate dashboards over the same tasks so each person can focus on those decisions.',
  'The React interface sends new assignments and progress updates to a Node.js API. MongoDB stores each task’s deadline, priority and status.','tasky'],
 ['E-Commerce','An online store I built during full-stack training. Shoppers can search the catalogue, narrow down products and manage their cart from a phone or laptop.',['React','Redux','Tailwind CSS'],
  'How can I narrow down a catalogue?',
  'I combined product search with filters so shoppers could refine a list without losing their search. I used Redux to keep the cart in sync when customers moved between the catalogue and cart views.',
  'I built responsive layouts with Tailwind CSS and connected account authentication to the shopping flow.']
]
const toggles=[...document.querySelectorAll('.switches button')],stage=$('#model-stage'),modal=$('#detail')
const code=p=>p[6]?'<a class="btn glass" target="_blank" rel="noopener noreferrer" href="https://github.com/Kailashrawat04/'+p[6]+'"><svg><use href="#git"/></svg>Code</a>':''
function preview(i){
 const head=(name,s)=>'<div class="mockhead"><b>'+name+'</b><span>'+s+'</span></div>'
 if(!i)return '<div class="mock venue">'+head('VenueVerse','Cinema　•　Stadiums')+'<div class="movie"><b>Beyond Orbit</b><span>Screen 01　 /　 7:30 PM</span></div><div class="seatwall">'+Array.from({length:72},(_,n)=>'<i class="'+([42,43].includes(n)?'selected':(n*7%9===2?'taken':''))+'"></i>').join('')+'</div><div class="choices"><span>D7 ＋ D8</span><b>View from seat</b></div></div>'
 if(i===1)return '<div class="mock money">'+head('Finance Copilot','Overview　 Accounts　 Budgets')+'<div class="number"><small>Net cash flow</small><b>₹24,800</b><span>Sample month</span></div><div class="bars">'+[37,28,47,72,45,57,81,38,51,60,90,75].map(n=>'<i style="height:'+n+'%"></i>').join('')+'</div><div class="choices"><span>Income　₹46,000</span><span>Expenses　₹21,200</span></div></div>'
 if(i===2)return '<div class="mock dev">'+head('DevConnector','Developers　 Feed　 Profile')+'<div class="profile"><strong>KR</strong><b>Kailash Rawat</b><span>Full-Stack Developer　 •　 Delhi, India</span></div><div class="repos">'+['Finance Copilot','DevConnector','Tasky'].map((x,j)=>'<div><svg><use href="#git"/></svg><b>'+x+'</b><span>'+(j?'JavaScript':'TypeScript')+'</span></div>').join('')+'</div></div>'
 if(i===3)return '<div class="mock tasks">'+head('Tasky','My tasks　 /　 Board')+'<h4>Project board</h4><div class="kanban">'+['To do','In progress','Done'].map((t,j)=>'<div><b>'+t+'</b><p>'+['Seat picker','Add 3D view','Project setup'][j]+'<i></i></p><p>'+['Ticket export','Test layouts','Create API'][j]+'<i></i></p></div>').join('')+'</div></div>'
 return '<div class="mock tasks store">'+head('Studio Store','New in　　 Apparel　　 Cart')+'<h4>Everyday essentials</h4><div class="kanban">'+['Indigo','Mint','Clay'].map((s,i)=>'<div><div class="shirt"><svg viewBox="0 0 100 100"><path fill="'+['#37458e','#569a89','#c47a4a'][i]+'" d="M35 8 Q50 30 65 8 L82 15 98 41 81 51 76 40 76 91 24 91 24 40 19 51 2 41 18 15Z"/></svg></div><b>'+s+' tee</b><br>₹799</div>').join('')+'</div></div>'
}
function choose(i,animate=true){
 toggles.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
 const p=projects[i]
 $('#screen').innerHTML=preview(i)
 $('#project-info').innerHTML='<h3>'+p[0]+'</h3><p>'+p[1]+'</p><div class="tech">'+p[2].map(s=>'<span>'+s+'</span>').join('')+'</div><div class="buttons"><button id="study" class="btn primary">Project details</button>'+code(p)+'</div>'
 $('#study').onclick=()=>{
   $('#detail-copy').innerHTML='<div class="kicker">'+p[0]+'</div><h3 id="detail-title">'+p[3]+'</h3><p>'+p[4]+'</p><div id="demo"></div><p>'+p[5]+'</p>'+(p[6]?'<div class="buttons">'+code(p)+'</div>':'')
   modal.showModal();modal.scrollTop=0
   if(i===0)stadium()
   if(i===1)ledger()
 }
 if(animate){
   const el=$('.showcase');el.classList.remove('change');void el.offsetWidth;el.classList.add('change')
   if(!document.documentElement.classList.contains('paused'))$('#laptop').animate([{rotate:'y 0deg'},{rotate:'y -16deg',offset:.4},{rotate:'y 0deg'}],{duration:570,easing:'ease-out'})
 }
}
toggles.forEach((b,i)=>{
 b.onclick=()=>choose(i)
 b.onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();let j=(i+(e.key==='ArrowRight'?1:-1)+toggles.length)%toggles.length;toggles[j].focus();choose(j)}
})
choose(0,false)
$('.close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
stage.onpointermove=e=>{
 if(document.documentElement.classList.contains('paused')||e.pointerType!=='mouse')return
 const r=stage.getBoundingClientRect()
 stage.style.setProperty('--ry',(19*(e.clientX-r.left)/r.width-11)+'deg')
 stage.style.setProperty('--rx',(-5-10*(e.clientY-r.top)/r.height)+'deg')
 stage.style.setProperty('--rz','0deg')
}
stage.onpointerleave=()=>['--rx','--ry','--rz'].forEach(prop=>stage.style.removeProperty(prop))
function ledger(){
 const data=[['Net cash flow','₹24,800',[24,31,17,41,33,48]],['Income','₹46,000',[43,59,37,70,69,86]],['Expenses','₹21,200',[19,28,20,29,36,38]]]
 $('#demo').innerHTML='<div class="ledger"><small>Six sample months</small><strong aria-live="polite"></strong><div class="bars"></div><div class="modes">'+data.map(([label])=>'<button>'+label+'</button>').join('')+'</div></div>'
 const btns=[...document.querySelectorAll('.modes button')]
 btns.forEach((btn,i)=>btn.onclick=()=>{
  btns.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  $('.ledger strong').textContent=data[i][1]
  $('.ledger .bars').innerHTML=data[i][2].map(v=>'<i style="height:'+v+'%"></i>').join('')
 })
 btns[0].click()
}
// A small interactive perspective model of the cricket venue, independent of the booking app.
function stadium(){
 $('#demo').innerHTML='<div class="stadium"><canvas width="960" height="620" tabindex="0" aria-label="3D illustration of a cricket ground. Drag or use arrow keys to rotate."></canvas><div><span>Drag to rotate</span><button type="button">Reset view</button></div></div>'
 const canvas=$('.stadium canvas'),ctx=canvas.getContext('2d')
 let yaw=.35,tilt=.59,sx,sy
 function draw(){
   ctx.clearRect(0,0,960,620)
   const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.cos(tilt),v=Math.sin(tilt)
   const A=(x,y,z)=>{
     const X=c*x+s*z,Z=-s*x+c*z,Y=u*y-v*Z,d=v*y+u*Z,k=(264-100*tilt)/(1-d/5)
     return [480+k*X,310-k*Y,d]
   }
   const r=(a,t,y)=>A(Math.cos(a)*t*1.15,y,Math.sin(a)*t)
   const polygon=(p,col)=>{ctx.beginPath();for(const a of p)ctx.lineTo(a[0],a[1]);ctx.closePath();ctx.fillStyle=col;ctx.fill()}
   const ring=(radius,y,col)=>polygon(Array.from({length:128},(_,j)=>r(j*Math.PI/64,radius,y)),col)
   ring(.94,0,'#244535');ring(.888,.001,'#e4f2b1');ring(.88,.002,'#429361')
   for(let i=0;i<5;i++)ring(.79-.12*i,.003,i%2?'#52a76a':'#4d9d61')
   polygon([A(-.065,.01,-.25),A(.065,.01,-.25),A(.065,.01,.25),A(-.065,.01,.25)],'#e8be86')
   const panels=[],N=144,d=2*Math.PI/N
   function panel(pts,col){panels.push([pts.reduce((a,p)=>a+p[2],0)/pts.length,pts,col])}
   for(let i=0;i<N;i++){
     const a=d*i,b=d*(i+1)
     function strip(k,h,l,g,col){panel([r(a,k,h),r(b,k,h),r(b,l,g),r(a,l,g)],col)}
     strip(.931,0,.96,.05,'#efc77e')
     for(let j=0;j<16;j++){
       let k=.96+j*.021,h=.054+j*.019
       strip(k,h,k+.022,h+.02,i%12===0||j===8?'#b0c5dc':j<8?(i+j)%4===0?'#5c9bfc':'#336fce':(i+j)%4===0?'#83cfff':'#368dcc')
     }
     strip(1.296,.358,1.306,.388,'#f8fdff');strip(1.306,.388,1.324,-.055,i%4===0?'#9eb4de':'#475e89')
     strip(1.32,.18,1.323,.21,'#72d2fe')
   }
   for(let j=0;j<4;j++){
     const a=(j+.5)*Math.PI/2
     const p=r(a,1.33,.34),q=r(a,1.33,.676)
     panel([[p[0]-4,p[1],p[2]],[p[0]+4,p[1],p[2]],[q[0]+4,q[1],q[2]],[q[0]-4,q[1],q[2]]],'#8ca6c8')
     panel([r(a-.08,1.33,.66),r(a+.08,1.33,.66),r(a+.08,1.33,.748),r(a-.08,1.33,.748)],'#f6fcff')
   }
   panels.sort((a,b)=>a[0]-b[0]);for(const [,p,col]of panels)polygon(p,col)
 }
 canvas.onpointerdown=e=>{sx=e.clientX;sy=e.clientY;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){yaw+=(e.clientX-sx)*.012;tilt=Math.min(.82,Math.max(.35,tilt+(e.clientY-sy)*.005));sx=e.clientX;sy=e.clientY;draw()}}
 canvas.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();yaw+=e.key==='ArrowRight'?.16:-.16;draw()}}
 $('.stadium button').onclick=()=>{yaw=.35;tilt=.59;draw()};draw()
}
