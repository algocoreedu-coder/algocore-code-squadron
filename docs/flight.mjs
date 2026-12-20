import {sprite,sea} from './art.mjs'
export class Flight{
 constructor(canvas,id,level,events,initial={}){
   this.c=canvas.getContext('2d');this.bg=sea(id)
   this.events=events;this.id=id;this.level=level
   this.keys=new Set();this.auto=true;this.lives=initial.lives??3;this.power=initial.power??1
   this.x=120;this.y=305;this.t=0;this.next=1.8;this.spawn=0;this.cool=0
   this.shield=3;this.bullets=[];this.shots=[];this.foes=[];this.drops=[];this.flashes=[]
   this.live=true;this.i=0;this.kills=0;this.rng=0
   this.abort=new AbortController()
   const opts={signal:this.abort.signal}
   const move=e=>{
     const r=canvas.getBoundingClientRect()
     this.target=[(e.clientX-r.left)*240/r.width,(e.clientY-r.top)*360/r.height-12]
   }
   canvas.addEventListener('pointerdown',e=>{if(!this.live)return;canvas.setPointerCapture(e.pointerId);move(e)},opts)
   canvas.addEventListener('pointermove',e=>{if(this.live&&canvas.hasPointerCapture(e.pointerId))move(e)},opts)
   canvas.addEventListener('pointerup',()=>this.target=null,opts)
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
 freeze(){this.live=false;this.keys.clear();this.target=null}
 resume(){this.live=true;this.shield=Math.max(2,this.shield);this.last=performance.now()}
 bossStart(hard){
   this.live=true;this.bullets=[];this.foes=[];this.shots=[];this.drops=[]
   const hp=Math.round(([23,40,62][this.level]+this.id*4)*(hard?1.26:1))
   this.boss={x:120,y:-30,hp,max:hp,hard,age:0,cool:2}
   this.shield=2.8;this.x=120;this.y=305;this.resume();this.events.hud()
 }
 burst(x,y,color){
   for(let i=0;i<12;i++)this.flashes.push({x,y,vx:Math.cos(i*3.88)*(13+i*2),vy:Math.sin(i*3.88)*(14+i*3),life:.33,color})
 }
 damage(){
   if(this.shield>0)return
   this.lives--;this.power=1;this.shield=3.2;this.events.sound('damage')
   this.burst(this.x,this.y,'#ff6c6a');this.events.hud()
   if(!this.lives){this.freeze();this.events.lose()}
 }
 update(dt){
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
     for(let i=0;i<this.power;i++){
       const a=i-(this.power-1)/2
       this.shots.push({x:this.x+5*a,y:this.y-11,vx:a*13})
     }
     this.cool=.173
   }
   for(const f of this.flashes){f.x+=f.vx*dt;f.y+=f.vy*dt;f.life-=dt}
   this.flashes=this.flashes.filter(f=>f.life>0)
   const b=this.boss,d=this.level
   if(!b){
     if((this.spawn-=dt)<=0&&this.foes.length<4){
       const j=this.i++,x=[120,76,174,110,48,148,200,85][j%8]
       this.foes.push({x,y:-10,origin:x,a:j,hp:1,speed:30+8*d+j%3*5,cool:2.5+(j%4)*.35})
       this.spawn=[1.72,1.4,1.15][d]
     }
     if(this.t>=this.next&&this.drops.length===0){
       this.drops.push({x:this.x,y:16});this.next=this.t+6.4
     }
     for(const p of this.drops){
       p.y+=dt*69;p.x+=Math.sign(this.x-p.x)*Math.min(Math.abs(this.x-p.x),dt*(p.y>this.y-63?115:28))
       if(Math.hypot(this.x-p.x,this.y-p.y)<24){
         this.drops=[];this.freeze();this.events.quiz();return
       }
       if(p.y>360){this.drops=[];this.freeze();this.events.quiz();return}
     }
     for(const f of this.foes){
       f.y+=dt*f.speed;f.x=f.origin+Math.sin(f.y*.024+f.a)*18
       if((f.cool-=dt)<0&&f.y<this.y-55&&d>0){
         this.bullets.push({x:f.x,y:f.y,vx:0,vy:46+10*d});f.cool=4
       }
       if(Math.hypot(f.x-this.x,f.y-this.y)<16){
         f.hp=0;this.damage();if(!this.live)return
       }
     }
   }else{
     b.age+=dt;b.y=Math.min(59,b.y+dt*52)
     b.x=120+Math.sin(b.age*(.77+d*.21))*(70+this.id*2)
     if(b.age>1.8)b.y=59+Math.sin(b.age*.95)*[0,4,8,10,6,9][this.id]
     if((b.cool-=dt)<=0){
       const count=(d+(b.hard?1:0)),speed=47+11*d
       const angle=Math.atan2(this.x-b.x,Math.max(30,this.y-b.y))+[0,.11,-.15,.21,-.22,.08][this.id]*Math.sin(b.age*2)
       for(let j=-count;j<=count;j++)this.bullets.push({x:b.x,y:b.y+14,vx:Math.sin(angle+j*.3)*speed,vy:Math.cos(angle+j*.3)*speed})
       b.cool=(2.45-.42*d)*(b.hard?.83:1)
     }
     if(Math.hypot(this.x-b.x,this.y-b.y)<28){this.damage();if(!this.live)return}
   }
   for(const s of this.shots){
     s.x+=s.vx*dt;s.y-=dt*252
     if(b&&b.y>8&&Math.abs(s.x-b.x)<29&&Math.abs(s.y-b.y)<16){
       s.y=-30;b.hp--;b.hit=.07
       if(b.hp<=0){this.freeze();this.events.win();return}
     }
     for(const f of this.foes)if(f.hp&&f.y>5&&Math.hypot(f.x-s.x,f.y-s.y)<12){
       s.y=-30;f.hp=0;this.kills++;this.burst(f.x,f.y,'#ffcd6e')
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
   if(b?.hit>0)b.hit-=dt
 }
 draw(){
   const c=this.c;c.imageSmoothingEnabled=false
   const y=Math.floor(this.t*31)%360
   c.drawImage(this.bg,0,y);c.drawImage(this.bg,0,y-360)
   const box=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),w,h)}
   for(const s of this.shots){box(s.x-1,s.y,3,9,'#6cffee');box(s.x,s.y,1,6,'#fff')}
   for(const f of this.foes)sprite(c,'enemy',f.x,f.y,2)
   for(const f of this.flashes)box(f.x,f.y,2,2,f.color)
   for(const p of this.drops){
     const r=17+Math.sin(this.t*6)*3
     c.beginPath();c.arc(p.x,p.y,r,0,Math.PI*2);c.fillStyle='#08213e88';c.fill()
     c.strokeStyle='#6dffbb';c.lineWidth=1;c.stroke()
     sprite(c,'drop',p.x,p.y,3)
   }
   const b=this.boss
   if(b){
     c.globalAlpha=b.hit>0?.68:1
     sprite(c,'boss',b.x,b.y,3,['#fa7262','#26dba7','#72c4ff','#ffa64d','#c294ff','#fbd675'][this.id]);c.globalAlpha=1
     box(20,9,200,6,'#102442');box(21,10,198*b.hp/b.max,4,b.hard?'#ff8066':'#ffd865')
   }
   for(const p of this.bullets){box(p.x-3,p.y-4,7,9,'#f14244');box(p.x-1,p.y-2,3,5,'#fff479')}
   if(this.shield>0){c.beginPath();c.arc(this.x,this.y,18,0,2*Math.PI);c.strokeStyle='#aeffe0';c.stroke()}
   sprite(c,'pilot',this.x,this.y,2)
 }
}
