import {sprite,sea} from './art.mjs'

// One row per revision mission. Positions are in 240 x 360 playfield pixels, times in seconds.
const stages=[
 {order:['scout','scout','wing'],         gap:1.68,cap:4,speed:34,volley:1,beam:0},
 {order:['wing','scout','sweep'],         gap:1.54,cap:4,speed:37,volley:2,beam:0},
 {order:['sweep','wing','guard'],         gap:1.44,cap:5,speed:40,volley:3,beam:1},
 {order:['dive','guard','wing','sweep'],  gap:1.34,cap:5,speed:42,volley:3,beam:1},
 {order:['guard','wing','dive','sweep'],  gap:1.24,cap:6,speed:44,volley:4,beam:2},
 {order:['wing','sweep','guard','dive'],  gap:1.14,cap:6,speed:46,volley:5,beam:2}
]
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi))
const wingOffset=25
const limit=42

// Separate the simulation from canvas, wall clock and DOM controls.
export class Combat{
 constructor(id,level,events,initial={}){
   this.stage=stages[id]
   this.events=events;this.id=id;this.level=level
   this.keys=new Set();this.auto=true;this.lives=initial.lives??3;this.power=initial.power??1
   this.x=120;this.y=305;this.t=0;this.next=1.8;this.spawn=.2;this.cool=0
   this.shield=2.2;this.bullets=[];this.shots=[];this.foes=[];this.drops=[];this.flashes=[]
   this.live=true;this.i=0;this.kills=0;this.round=0;this.salvo=0
 }
 freeze(){this.live=false;this.keys.clear();this.target=null}
 resume(){this.live=true;this.last=performance.now()}
 afterQuiz(round){
   this.round=round
   this.shield=Math.max(this.shield,1.15)
   this.resume()
 }
 retry(){
   this.lives=3;this.bullets=[];this.foes=[];this.shots=[]
   if(this.boss){this.power=this.boss.startPower;this.bossStart(this.boss.hard)}
   else {this.shield=2.2;this.spawn=.35;this.resume()}
 }
 bossStart(hard){
   this.bullets=[];this.foes=[];this.shots=[];this.drops=[];this.flashes=[]
   const d=this.level,i=this.id,m=hard?1.18:1
   const wing=Math.round((5+i+2*d)*m),core=Math.round((21+3*i+7*d)*m)
   this.boss={x:120,y:-28,core,coreMax:core,wing,parts:[wing,wing],phase:1,
     hard,startPower:this.power,age:0,cool:1.96,attack:0,beam:null,beamCool:4.4,anchor:120,still:0,flash:0,lastHit:[0,0]}
   this.shield=2.1;this.x=120;this.y=305;this.cool=0;this.resume();this.events.hud()
 }
 burst(x,y,color){
   for(let i=0;i<12;i++)this.flashes.push({x,y,vx:Math.cos(i*3.88)*(13+i*2),vy:Math.sin(i*3.88)*(14+i*3),life:.33,color})
 }
 damage(){
   if(this.shield>0)return
   this.lives--;this.power=1;this.shield=[2.8,2.35,2][this.level];this.events.sound('damage')
   this.burst(this.x,this.y,'#ff6c6a');this.events.hud()
   if(!this.lives){this.freeze();this.events.lose()}
 }
 fan(x,y,count,speed,gap,angle=Math.atan2(this.x-x,Math.max(40,this.y-y))){
   // Lock the aim at launch. The player can dodge instead of outrunning homing shots.
   const base=clamp(angle,-1.03,1.03)
   for(let j=0;j<count&&this.bullets.length<limit;j++){
     const a=clamp(base+(j-(count-1)/2)*gap,-1.42,1.42)
     this.bullets.push({x,y,vx:Math.sin(a)*speed,vy:Math.cos(a)*speed})
   }
 }
 formation(){
   const {stage,id,level:d,round:r}=this
   const j=this.i++,type=stage.order[(j+Math.floor(r/2))%stage.order.length]
   const sign=j%2?1:-1,side=120+sign*91
   const center=[120,56,186,85,146,35,200][(j+id)%7]
   const create=(kind,x,dir=0)=>{
     if(this.foes.length>=stage.cap+(d===2?1:0))return
     const hp=kind==='guard'?3+d:kind==='wing'||kind==='dive'?2:1
     this.foes.push({kind,x,origin:x,y:-12,hp,dir,age:0,
       speed:(stage.speed+5*d+1.5*r)*(kind==='guard'?.64:kind==='dive'?1.28:1),
       cool:(kind==='dive'?.77:1.28)+.11*(j%3)-.09*d})
   }
   if(type==='wing'){create(type,35,1);create(type,205,-1)}
   else create(type,type==='sweep'||type==='dive'?side:center,-sign)
   this.spawn=stage.gap*[1.1,.94,.80][d]*(1-.045*r)
 }
 wave(dt){
   const d=this.level
   if((this.spawn-=dt)<=0&&this.foes.length<this.stage.cap+(d===2?1:0))this.formation()
   if(this.t>=this.next&&!this.drops.length){
     this.drops.push({x:this.x,y:16});this.next=this.t+6.4
   }
   for(const p of this.drops){
     p.y+=dt*69;p.x+=Math.sign(this.x-p.x)*Math.min(Math.abs(this.x-p.x),dt*(p.y>this.y-63?115:28))
     if(Math.hypot(this.x-p.x,this.y-p.y)<24||p.y>360){
       this.drops=[];this.freeze();this.events.quiz();return
     }
   }
   for(const f of this.foes){
     f.age+=dt;f.y+=dt*f.speed
     if(f.kind==='sweep')f.x=f.origin+f.dir*(92-92*Math.cos(f.age*1.08))
     else if(f.kind==='dive'){
       if(f.age<1.05)f.vx=clamp((this.x-f.x)*.67,-64,64)
       else f.x=clamp(f.x+dt*f.vx,14,226)
     }else if(f.kind==='wing')f.x=f.origin+f.dir*(42-42*Math.cos(f.age*1.14))
     else f.x=clamp(f.origin+Math.sin(f.age*1.65+f.origin)*21,14,226)
     f.cool-=dt
     if(f.cool<=0&&f.y<this.y-45&&f.y>10){
       const n=f.kind==='guard'?3:f.kind==='sweep'&&d>0?2:1
       const speed=65+14*d+3*this.id+this.round*2
       this.fan(f.x,f.y+8,n,speed,.24)
       f.cool=(f.kind==='guard'?2.45:2.95)-.3*d-.06*this.round
     }
     if(Math.hypot(f.x-this.x,f.y-this.y)<16){
       f.hp=0;this.damage();if(!this.live)return
     }
   }
 }
 assault(b,dt){
   const d=this.level,p=b.phase,rank=this.id
   b.age+=dt;b.flash=Math.max(0,b.flash-dt)
   b.x=120+Math.sin(b.age*(.64+.045*rank+.1*d))*(56+rank*3)
   b.y=Math.min(58,-28+b.age*56)+Math.sin(b.age*1.35)*(3+rank)
   // Staying in one lane lets the boss zero in. Moving across a lane breaks the lock.
   if(Math.abs(this.x-b.anchor)>14){b.still=0;b.anchor=this.x}
   b.still+=dt
   if(b.still>=3.35){
     this.fan(b.x,b.y+15,1,110+10*d,0)
     b.still=0
   }
   if((b.cool-=dt)<=0){
     const speed=75+4*rank+14*d+(p-1)*9+(b.hard?7:0)
     const count=this.stage.volley+d+(b.hard?1:0)
     const cycle=b.attack++%3
     if(cycle===0||p===3&&cycle===2){
       this.fan(b.x,b.y+15,Math.min(8,Math.max(3,count+p-1)),speed,.235)
     }else if(cycle===1){
       // Independent wing guns stop firing when their pod is destroyed.
       if(p===3)this.fan(b.x,b.y+15,Math.min(count+3,9),speed*.86,.29,.35*Math.sin(b.age*2))
       else for(const [k,hp] of b.parts.entries())if(hp)this.fan(b.x+(2*k-1)*wingOffset,b.y+8,rank>=3?3:1,speed,.2)
     }else{
       this.fan(b.x,b.y+15,count+2,speed*.88,.30,.24*Math.sin(b.age))
     }
     b.cool=Math.max(.93,2.19-.085*rank-.23*d-.16*(p-1)-(b.hard?.12:0))
   }
   if(this.stage.beam&&p>=2&&!b.beam&&(b.beamCool-=dt)<=0){
     const x=this.x,lanes=[x]
     if(this.stage.beam===2&&p===3)lanes.push(x<120?x+78:x-78)
     b.beam={lanes,time:1.15-.1*d,warning:true}
     this.events.sound('lock')
   }
   const beam=b.beam
   if(beam){
     beam.time-=dt
     if(beam.warning&&beam.time<=0){beam.warning=false;beam.time=.38}
     if(!beam.warning&&beam.lanes.some(x=>Math.abs(x-this.x)<14))this.damage()
     if(beam.time<=0){b.beam=null;b.beamCool=4.4-.23*rank-.3*d}
   }
   if(this.live&&Math.abs(this.x-b.x)<31&&Math.abs(this.y-b.y)<20)this.damage()
 }
 strike(b,s){
   if(b.age<1.55||Math.abs(s.y-b.y)>15||Math.abs(s.x-b.x)>36)return
   s.y=-30
   if(b.phase<3){
     const k=s.x<b.x?0:1,x=b.x+(2*k-1)*wingOffset
     if(!b.parts[k]||Math.abs(s.x-x)>11||b.lastHit[k]===s.salvo)return
     b.lastHit[k]=s.salvo;b.flash=.065
     if(--b.parts[k]===0){
       this.burst(x,b.y,'#ffe176');b.phase++
       b.beamCool=Math.min(b.beamCool,1.35)
       this.events.sound('get');this.events.hud()
     }
   }else if(Math.abs(s.x-b.x)<=17){
     // A five-shot spread covers more space, but cannot shred the core in one pass.
     if(b.salvo!==s.salvo){b.salvo=s.salvo;b.hits=0}
     if(b.hits++>=2)return
     b.flash=.07
     if(--b.core===0){this.freeze();this.events.win()}
   }
 }
 update(dt){
   if(!this.live)return
   this.t+=dt;this.shield-=dt;this.cool-=dt
   const key=(a,b)=>+(this.keys.has(a)||this.keys.has(b))
   const v=151*dt
   if(this.target){
     for(const [i,k] of ['x','y'].entries())this[k]+=Math.min(v*1.8,Math.max(-v*1.8,this.target[i]-this[k]))
   }else{
     this.x+=v*(key('ArrowRight','KeyD')-key('ArrowLeft','KeyA'))
     this.y+=v*(key('ArrowDown','KeyS')-key('ArrowUp','KeyW'))
   }
   this.x=Math.max(15,Math.min(this.x,225));this.y=Math.max(72,Math.min(this.y,340))
   if((this.auto||this.keys.has('Space'))&&this.cool<=0){
     this.salvo++
     for(let i=0;i<this.power;i++){
       const a=i-(this.power-1)/2
       this.shots.push({x:this.x+5*a,y:this.y-11,vx:a*13,salvo:this.salvo})
     }
     this.cool=.173
   }
   for(const f of this.flashes){f.x+=f.vx*dt;f.y+=f.vy*dt;f.life-=dt}
   this.flashes=this.flashes.filter(f=>f.life>0)
   const b=this.boss
   if(b)this.assault(b,dt)
   else this.wave(dt)
   if(!this.live)return
   for(const s of this.shots){
     s.x+=s.vx*dt;s.y-=dt*252
     if(b){
       this.strike(b,s)
       if(!this.live)return
     }else for(const f of this.foes)if(f.hp&&f.y>5&&Math.hypot(f.x-s.x,f.y-s.y)<(f.kind==='guard'?15:12)){
       s.y=-30
       if(--f.hp===0){this.kills++;this.burst(f.x,f.y,'#ffcd6e')}
       break
     }
   }
   this.shots=this.shots.filter(s=>s.y>0)
   this.foes=this.foes.filter(f=>f.hp>0&&f.y<376)
   for(const p of this.bullets){
     p.x+=p.vx*dt;p.y+=p.vy*dt
     if(Math.hypot(p.x-this.x,p.y-this.y)<9){
       p.y=500;this.damage();if(!this.live)return
     }
   }
   this.bullets=this.bullets.filter(p=>p.y<365&&p.x>0&&p.x<240)
 }
}

export class Flight extends Combat{
 constructor(canvas,id,level,events,initial={}){
   super(id,level,events,initial)
   this.c=canvas.getContext('2d');this.bg=sea(id)
   this.abort=new AbortController()
   const opts={signal:this.abort.signal}
   const move=e=>{
     const r=canvas.getBoundingClientRect()
     this.target=[(e.clientX-r.left)*240/r.width,(e.clientY-r.top)*360/r.height-12]
   }
   canvas.addEventListener('pointerdown',e=>{if(!this.live)return;canvas.setPointerCapture(e.pointerId);move(e)},opts)
   canvas.addEventListener('pointermove',e=>{if(this.live&&canvas.hasPointerCapture(e.pointerId))move(e)},opts)
   canvas.addEventListener('pointerup',()=>this.target=null,opts)
   canvas.addEventListener('pointercancel',()=>this.target=null,opts)
   const motion=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyS','KeyA','KeyD','Space']
   window.addEventListener('keydown',e=>{
     if(!this.live)return
     if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();events.pause();return}
     if(motion.includes(e.code)){
       if(e.code==='Space'&&e.target.matches('button'))return
       e.preventDefault();this.target=null;this.keys.add(e.code)
     }
   },opts)
   window.addEventListener('keyup',e=>this.keys.delete(e.code),opts)
   window.addEventListener('blur',()=>{if(this.live)events.pause()},opts)
   this.last=performance.now()
   const frame=now=>{
     if(this.abort.signal.aborted)return
     if(this.live){
       this.update(Math.min((now-this.last)/1000,.045))
       this.draw()
     }
     this.last=now
     if(!this.abort.signal.aborted)this.frame=requestAnimationFrame(frame)
   }
   this.frame=requestAnimationFrame(frame);this.draw()
 }
 destroy(){this.live=false;this.abort.abort();cancelAnimationFrame(this.frame)}
 draw(){
   const c=this.c;c.imageSmoothingEnabled=false
   const y=Math.floor(this.t*31)%360
   c.drawImage(this.bg,0,y);c.drawImage(this.bg,0,y-360)
   const box=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),w,h)}
   const b=this.boss
   if(b?.beam)for(const x of b.beam.lanes){
     const warn=b.beam.warning
     box(x-13,0,26,360,warn?'#ec41563b':'#ff3845bb')
     if(warn){
       for(let h=0;h<360;h+=14){
         box(x-13,h,2,8,'#ffdb74');box(x+11,h,2,8,'#ffdb74')
       }
       box(x-2,287,4,10,'#fff7ad');box(x-2,300,4,4,'#fff7ad')
     }else{
       box(x-7,0,14,360,'#ff9642');box(x-3,0,6,360,'#fffbed')
     }
   }
   for(const s of this.shots){box(s.x-1,s.y,3,9,'#6cffee');box(s.x,s.y,1,6,'#fff')}
   for(const f of this.foes){
     sprite(c,f.kind==='guard'?'armour':f.kind==='dive'?'dart':'enemy',f.x,f.y,2,
       {wing:'#ffae4b',sweep:'#fba4fb'}[f.kind])
     if(f.hp>1)for(let i=0;i<f.hp;i++)box(f.x-2*f.hp+4*i,f.y-13,3,2,'#ffe0a0')
     if(f.cool<.35&&f.y<this.y-45)box(f.x-2,f.y+8,5,4,'#fffcbe')
   }
   for(const f of this.flashes)box(f.x,f.y,2,2,f.color)
   for(const p of this.drops){
     const r=17+Math.sin(this.t*6)*3
     c.beginPath();c.arc(p.x,p.y,r,0,Math.PI*2);c.fillStyle='#08213e88';c.fill()
     c.strokeStyle='#6dffbb';c.lineWidth=1;c.stroke()
     sprite(c,'drop',p.x,p.y,3)
   }
   if(b){
     c.globalAlpha=b.flash>0?.68:1
     sprite(c,'boss',b.x,b.y,4,['#fa7262','#26dba7','#72c4ff','#ffa64d','#c294ff','#fbd675'][this.id]);c.globalAlpha=1
     for(const [k,hp] of b.parts.entries()){
       const x=b.x+(2*k-1)*wingOffset
       box(x-8,b.y-7,16,15,'#101d39')
       if(hp){
         box(x-6,b.y-5,12,11,'#ff7c31')
         box(x-4,b.y-3,8,7,'#fff48c')
         box(x-9,b.y-14,18,4,'#172143');box(x-8,b.y-13,16*hp/b.wing,2,'#ffe065')
       }else box(x-5,b.y-2,10,4,'#485678')
     }
     if(b.phase<3){
       c.beginPath();c.arc(b.x,b.y,16,0,Math.PI*2);c.fillStyle='#062650ad';c.fill()
       c.strokeStyle='#91faff';c.lineWidth=1.5;c.stroke()
       box(b.x-4,b.y-5,8,6,'#b9ffff');box(b.x-2,b.y-3,4,4,'#0a3359')
       box(b.x-6,b.y,12,7,'#b9ffff');box(b.x-1,b.y+2,2,3,'#102442')
     }else{
       box(b.x-8,b.y-8,16,16,'#ff7826')
       box(b.x-5,b.y-5,10,10,'#fff582')
     }
     const hp=b.parts[0]+b.parts[1]+b.core
     box(20,7,200,8,'#0f1d35');box(21,8,198*hp/(2*b.wing+b.coreMax),6,b.hard?'#ff8066':'#ffd865')
     box(46,16,148,13,'#0f1d35')
     c.fillStyle='#ffffff';c.font='bold 10px monospace';c.textAlign='center'
     c.fillText(this.events.bossLabel?.(b)??(b.age<1.55?'BOSS  /  CHUẨN BỊ':(b.phase+'/3  '+(b.phase===3?'BẮN LÕI':'BẮN Ụ VÀNG'))),120,26)
   }
   for(const p of this.bullets){box(p.x-3,p.y-4,7,9,'#f14244');box(p.x-1,p.y-2,3,5,'#fff479')}
   if(b?.still>2.65){
     const x=this.x,y=this.y
     for(const side of [-1,1]){
       box(x+side*19,y-6,2,12,'#ffae67')
       box(x+side*19-3,y-1,7,2,'#ffae67')
     }
   }
   if(this.shield>0){c.beginPath();c.arc(this.x,this.y,18,0,2*Math.PI);c.strokeStyle='#aeffe0';c.stroke()}
   sprite(c,'pilot',this.x,this.y,2)
 }
}
