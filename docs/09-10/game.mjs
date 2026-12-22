import {forgetClass} from './review.mjs'
import {panorama} from '../art.mjs'
import {Flight} from '../flight.mjs'
import {units} from './missions.mjs'
import {symbol,preview} from './board.mjs'
import {lab} from './lab.mjs'
const $=s=>document.querySelector(s),main=$('#main'),modal=$('#modal')
const key='algocore-code-squadron-0478-db-logic-v1'
const pad=i=>String(i).padStart(2,'0')
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(act,title,i='',cls='')=>`<button data-act="${act}" data-id="${i}" class="${cls}">${title}</button>`
const fresh=()=>({sound:false,level:1,tracks:units.map(()=>({first:[],latest:[],passed:[],attempts:[],drafts:[],boss:false}))})
let data=fresh(),flight=null,session=null,soundContext,closeAction=null
try{
 const saved=JSON.parse(localStorage.getItem(key))
 if(saved?.tracks?.length===units.length)data=saved
}catch{}
function save(){
 try{localStorage.setItem(key,JSON.stringify(data));return true}
 catch{$('#toast').textContent='Storage unavailable. Progress will last until you reload.';return false}
}
function sound(type){
 if(!data.sound)return
 try{
  soundContext??=new AudioContext();soundContext.resume()
  const ctx=soundContext
  const notes={lock:[784,392],win:[392,523,659,784],correct:[659,880],damage:[147,87],get:[523],bad:[262,196]}[type]||[523]
  notes.forEach((f,i)=>{
    let osc=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.085
    osc.type='triangle';osc.frequency.value=f;g.gain.setValueAtTime(.095,t);g.gain.exponentialRampToValueAtTime(.001,t+.15)
    osc.connect(g);g.connect(ctx.destination);osc.start(t);osc.stop(t+.18)
  })
 }catch{}
}
function audioLabel(){
 $('#audio').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="'+(data.sound?'M15 8q4 4 0 8M18 4q8 8 0 16':'M16 9l6 6m0-6-6 6')+'"/></svg>'
 $('#audio').setAttribute('aria-label',data.sound?'Mute sound':'Enable sound')
}

function close(){closeAction=null;modal.close()}
function leave(){
 close();flight?.destroy();flight=null;session=null;window.scrollTo(0,0)
}
function dialog(title,body,handler=null){
 closeAction=handler
 modal.innerHTML=`<div class="mhead"><h2 id="dlgTitle">${title}</h2><button class="icon" data-act="dismiss" aria-label="Close">×</button></div>${body}`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function dismiss(){const cb=closeAction;close();cb?.()}
modal.oncancel=e=>{e.preventDefault();dismiss()}
const count=a=>a.filter(Boolean).length
const mistakes=t=>t.latest.filter(x=>x===false).length
function segments(t){
 return `<div class="segments" aria-label="${count(t.latest)} of 6 correct">${Array.from({length:6},(_,j)=>`<i class="${t.latest[j]?'good':t.latest[j]===false?'miss':''}"></i>`).join('')}</div>`
}
const numberOfLabs=i=>i<6?1:4
const totals=()=>data.tracks.reduce((r,t)=>({correct:r.correct+count(t.latest),labs:r.labs+count(t.passed),boss:r.boss+Number(t.boss)}),{correct:0,labs:0,boss:0})
function card(i){
 const u=units[i],t=data.tracks[i],labs=count(t.passed)
 return `<article class="card ${t.boss?'done':''}">
 <div class="row"><div class="badge">${i<6?['ID','Aa','>=','OR','#','Σ'][i]:symbol(['AND','XOR','OR','NAND','NOT','NOR'][i-6])}</div>
 <div class="info"><div class="kicker">Mission ${pad(i+1)} ${t.boss?' · ★':''}</div><h3>${u.title}</h3></div>
 <button data-act="fly" data-id="${i}" class="icon" aria-label="Fly mission ${i+1}">▶</button></div>
 <div class="desc">${u.focus}</div>
 <div class="row">${segments(t)}<span class="small">${count(t.latest)}/6 · ${labs}/${numberOfLabs(i)} lab${i<6?'':'s'}</span></div>
 <div class="tabs">${btn('learn','Learn',i)}${btn('quiz','Quiz',i)}${btn('lab',i<6?'SQL lab':'Logic lab',i)}</div>
 ${mistakes(t)?btn('retryQ','Retry missed questions ('+mistakes(t)+')',i,'warn mini'):''}
 </article>`
}
function locationFor(hash){
 if(location.hash!==hash)history.replaceState(null,'',hash||location.pathname)
}
function home(){
 leave()
 locationFor('')
 const t=totals(),next=data.tracks.findIndex(t=>!t.boss)
 main.innerHTML=`<section class="hero"><canvas aria-hidden="true" id="sky"></canvas><div class="hero-copy">
 <div class="kicker">IGCSE 0478 &nbsp; / &nbsp; PAPER 2 &nbsp; · &nbsp; 09 + 10</div>
 <h1>CODE <em>SQUADRON</em></h1>
 <p>Databases &amp; Boolean Logic<br>Run SQL queries, draw working circuits and fly 12 missions.</p>
 <div class="actions">${btn('fly','▶ &nbsp; Fly mission '+pad(Math.max(next,0)+1),Math.max(next,0),'primary')}${btn('lab','SQL lab',0)}${btn('lab','Draw circuits',6)}</div></div></section>
 <div class="titleline"><b class="subtle">${t.correct}/72 checks · ${t.labs}/30 labs · ${t.boss}/12 bosses</b>
 <label class="minor">Flight difficulty &nbsp;<select id="level">${['Practice','Standard','Challenge'].map((s,k)=>`<option value="${k}" ${data.level===k?'selected':''}>${s}</option>`).join('')}</select></label></div>
 ${[0,6].map((offset,k)=>`<section id="chapter${k+9}" class="chapter">
 <div class="titleline"><h2><span>${pad(9+k)}</span> ${k?'Boolean logic':'Databases'}</h2>
 ${btn('jump',k?'↑ Chapter 9':'Chapter 10 ↓',k?9:10,'mini')}</div>
 <div class="missions">${units.slice(offset,offset+6).map((_,i)=>card(offset+i)).join('')}</div></section>`).join('')}
 <p class="minor foot">Original AlgoCore practice for Cambridge IGCSE Computer Science 0478 (2026–2028), sections 9 and 10. Results and drafts stay in this browser.</p>`
 panorama($('#sky'))
 $('#level').onchange=e=>{data.level=Number(e.target.value);save()}
}
function learn(i){
 leave()
 locationFor('#learn/'+pad(i+1))
 const u=units[i]
 let step=0
 main.innerHTML=`<div class="between wrap">${btn('home','‹ Missions','','mini')}<span class="kicker">Chapter ${i<6?'9':'10'} · Mission ${pad(i+1)}</span></div>
 <div class="titleline"><h2>${u.title}</h2></div>
 <section class="labgrid"><article class="panel brief"><h3>${u.focus}</h3>
 <ol>${u.notes.map(note=>'<li>'+esc(note)+'</li>').join('')}</ol>
 ${i>=6?`<div class="legend">${['NOT','AND','OR','NAND','NOR','XOR'].map(op=>`<div>${symbol(op)}${op}</div>`).join('')}</div>`:''}</article>
 <article class="panel brief"><h3>Worked example</h3><pre>${esc(u.example)}</pre>
 ${i===6||i===8||i===9?preview(({6:'A AND (NOT B)',8:'(A OR B) AND C',9:'(A XOR B) AND (NOT C)'})[i],i===6?2:3):''}
 <p id="step" class="tip" aria-live="polite"></p><div class="between"><button id="prev">Back</button><span id="stepno"></span><button id="forward">Next step</button></div></article></section>
 <div class="actions checkbar">${btn('quiz','Try 6 questions',i,'primary')}${btn('lab',i<6?'Open SQL lab':'Open logic lab',i)}${btn('fly','▶ Fly',i)}${i<11?btn('learn','Next lesson →',i+1):''}</div>`
 const render=()=>{
   $('#step').textContent=u.steps[step]
   $('#stepno').textContent=(step+1)+' / '+u.steps.length
   $('#prev').disabled=step===0
   $('#forward').textContent=step===u.steps.length-1?'Restart':'Next step'
 }
 $('#prev').onclick=()=>{step--;render()}
 $('#forward').onclick=()=>{step=(step+1)%u.steps.length;render()}
 render()
}
function report(){
 const t=totals(),resume=flight?.live
 if(resume)flight.freeze()
 dialog('Your results',`<p>${t.correct}/72 correct on the latest attempts · ${t.labs}/30 labs passed · ${t.boss}/12 bosses defeated</p>
 <div class="data"><table><thead><tr><th>Mission</th><th>First</th><th>Latest</th><th>Labs</th><th>Boss</th></tr></thead>
 <tbody>${data.tracks.map((t,i)=>`<tr><td>${pad(i+1)} · ${units[i].title}</td><td>${count(t.first)}/6</td><td>${count(t.latest)}/6</td><td>${count(t.passed)}/${numberOfLabs(i)}</td><td>${t.boss?'Won':'–'}</td></tr>`).join('')}</tbody></table></div>
 <p>First records your first answer to each question. Latest includes corrections. Lab ticks mark tasks passed at least once.</p>
 <div class="actions">${btn('csv','Download CSV','','primary')}${btn('reset','Switch learner')}</div>`,resume?()=>flight?.resume():null)
}
function exportCSV(){
 const rows=data.tracks.map((t,i)=>[i+1,units[i].title,count(t.first),count(t.latest),count(t.passed),numberOfLabs(i),t.boss,t.latest.map((v,j)=>v===false?j+1:'').filter(Boolean).join(' ')])
 const csv=['Mission,Topic,First,Latest,Labs passed,Labs available,Boss,Retry',...rows.map(r=>r.join(','))].join('\r\n')
 const a=document.createElement('a')
 a.download='Code-Squadron-09-10.csv'
 a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function help(){
 const resume=flight?.live
 if(resume)flight.freeze()
 dialog('How to play',`<p><b>Learn</b> opens notes and a worked example. Predict each step. Choose <b>Quiz</b> to practise the six questions without flying. Retry missed questions from the mission card.</p>
 <p><b>SQL lab</b> lets you write and check a query on Fleet. In the <b>Logic lab</b>, draw circuits, complete truth tables and write expressions. Draw by connecting a source pin to a destination. Use the wiring list for keyboard access.</p>
 <p><b>Fly</b> with the arrow keys, WASD or a finger. Collect a plus to answer a question. A correct answer boosts firepower. Five in a row earn one life. Press P to pause and hold Space if auto-fire is off.</p>
 <p>Answer at least five correctly to face the standard boss. Otherwise the boss is stronger. Destroy both wing pods, then the core. Move away from marked lanes.</p>
 <p>Use Results to download your progress before switching learners. Check answer uses local tests. In a lab, choose AI feedback and confirm with your teacher’s class code for an optional OpenAI review. Both games share the same daily limits.</p>`,resume?()=>flight?.resume():null)
}

function start(i,mode){
 leave()
 locationFor('#'+(mode==='fly'?'fly':'quiz')+'/'+pad(i+1))
 const u=units[i],record=data.tracks[i]
 const list=u.questions.map((_,j)=>j).filter(j=>mode!=='retryQ'||record.latest[j]===false)
 if(!list.length){home();return}
 session={i,u,record,list,index:0,correct:0,streak:0,missed:[],start:Date.now()}
 if(mode!=='fly'){
   main.innerHTML=`<div class="panel brief"><h2>${u.title}</h2><p>${u.focus}</p></div>`
   question();return
 }
 main.innerHTML=`<section class="flight"><div class="playbox"><div id="hud"></div><canvas id="game" width="240" height="360" tabindex="0" aria-label="Fly with arrows, WASD or touch. Press P to pause."></canvas></div>
 <aside class="panel side"><span class="kicker">Mission ${pad(i+1)} · Chapter ${i<6?'9':'10'}</span><h2>${u.title}</h2>
 <div id="flightInfo"></div><p class="minor">Drag or use the arrow keys. Collect + to answer. Move away from warning lines.</p>
 <div class="actions">${btn('skip','Next question','','primary')}${btn('auto','Auto-fire on')}${btn('home','Exit')}</div></aside></section>`
 const bossLabel=b=>b.age<1.55?'BOSS / GET READY':b.phase+'/3 '+(b.phase===3?'HIT THE CORE':'HIT THE PODS')
 flight=new Flight($('#game'),Math.floor(i/2),data.level,{hud,sound,bossLabel,quiz:question,pause,lose,win:()=>{record.boss=true;save();sound('win');finish(true)}})
 hud();$('#game').focus({preventScroll:true})
 if(innerWidth<760)main.scrollIntoView()
}
function hud(){
 if(!flight)return
 const b=flight.boss,s=session
 $('#hud').innerHTML=`<span class="hearts" aria-label="${flight.lives} lives">${'♥'.repeat(flight.lives)}</span><span>⚡ ×${flight.power}</span><span class="timer" id="time">${time()}</span>${btn('pause','Pause')}`
 $('#flightInfo').innerHTML=`<div class="between"><b>${b?'Boss · '+(b.hard?'Hard':'Standard'):'Questions '+s.index+'/6'}</b><span class="good">${s.correct} correct</span></div>
 <p>${s.u.focus}</p>${segments(s.record)}
 <p>${b?'Phase '+b.phase+'/3 · '+(b.phase===3?'Hit the core':'Target the gold wing pods'):'Streak '+s.streak+' · 5 correct in a row earn a life'}</p>`
 $('[data-act="skip"]').hidden=!!b
}
function time(){
 const sec=Math.floor((Date.now()-session.start)/1000)
 return pad(Math.floor(sec/60))+':'+pad(sec%60)
}
setInterval(()=>{if(flight&&$('#time'))$('#time').textContent=time()},500)
function pause(){
 if(!flight?.live)return
 flight.freeze()
 dialog('Paused','<div class="actions">'+btn('dismiss','Resume','','primary')+btn('home','Exit')+'</div>',()=>flight?.resume())
}
function lose(){
 const retry=()=>{flight.retry();hud();$('#game').focus({preventScroll:true})}
 dialog('Out of lives','<p>Retry with your answers intact.</p><div class="actions">'+btn('dismiss','Retry','','primary')+btn('home','Exit')+'</div>',retry)
}
function question(){
 flight?.freeze()
 const s=session,j=s.list[s.index],q=s.u.questions[j]
 const order=[0,1,2]
 for(let k=2;k>0;k--){const r=Math.floor(Math.random()*(k+1));[order[k],order[r]]=[order[r],order[k]]}
 const answer=q.key?`<form id="gap"><label for="fill">Your answer</label><div class="row"><input id="fill" autocomplete="off" spellcheck="false" maxlength="48" required><button type="submit" class="primary">Check</button></div></form>`:
 `<div class="choices">${order.map((id,n)=>`<button data-option="${id}"><b>${'ABC'[n]}</b><span>${esc(q.options[id])}</span></button>`).join('')}</div>`
 dialog(s.u.title,`<div class="between wrap"><span class="kicker">Mission ${pad(s.i+1)} · Question ${s.index+1}/${s.list.length}</span>${btn('home','Exit','','mini')}</div>
 <p class="prompt">${esc(q.prompt)}</p>${q.symbol?symbol(q.symbol):''}${answer}<div id="outcome" role="status"></div><div id="follow"></div>`,home)
 let answered=false
 function answerNow(ok,chosen){
   if(answered)return
   answered=true
   if(s.record.first[j]==null)s.record.first[j]=ok
   s.record.latest[j]=ok
   if(ok){
     s.correct++;s.streak++
     if(flight){
       flight.power=Math.min(5,flight.power+1)
       if(s.streak%5===0)flight.lives=Math.min(6,flight.lives+1)
     }
   }else{s.streak=0;s.missed.push(j)}
   save();sound(ok?'correct':'bad')
   if(q.key){$('#fill').disabled=true;$('#gap button').disabled=true}
   else for(const b of modal.querySelectorAll('[data-option]')){
     b.disabled=true
     if(b.dataset.option==='0')b.classList.add('right')
     else if(b===chosen)b.classList.add('wrong')
   }
   const key=q.key?q.key.split('|')[0]:q.options[0]
   $('#outcome').innerHTML=`<p class="${ok?'good':'warn'}"><b>${ok?'Correct!':'Correct answer · '+esc(key)}</b></p><p>${esc(q.why)}</p>`
   const last=s.index+1===s.list.length
   $('#follow').innerHTML=btn('next',flight?(last?'Meet the boss':'Keep flying'):(last?'See results':'Next question'),'','primary')
   $('#follow button').focus()
   if(flight)hud()
 }
 if(q.key){
   $('#gap').onsubmit=e=>{
     e.preventDefault()
     const v=$('#fill').value.trim().toUpperCase()
     if(v)answerNow(q.key.split('|').includes(v))
   }
   $('#fill').focus()
 }else{
   for(const b of modal.querySelectorAll('[data-option]'))b.onclick=()=>answerNow(b.dataset.option==='0',b)
   $('.choices button').focus()
 }
}
function next(){
 close()
 const s=session
 s.index++
 if(s.index<s.list.length){
   if(!flight){question();return}
   flight.afterQuiz(s.index);hud();$('#game').focus({preventScroll:true});return
 }
 if(!flight){finish(false);return}
 const hard=s.correct<5
 dialog('Boss encounter',`<p>${s.correct}/6 correct. The ${hard?'stronger':'standard'} boss is approaching. Destroy both gold wing pods to expose the core.</p>
 <div class="actions">${btn('dismiss','Start battle','','primary')}${btn('home','Exit')}</div>`,()=>{
   flight.bossStart(hard);hud();$('#game').focus({preventScroll:true})
 })
}
function finish(won){
 const s=session
 dialog(won?'Boss defeated!':'Quiz results',`<span class="kicker">Mission ${pad(s.i+1)} · ${s.u.title}</span>
 <p>You answered ${s.correct} of ${s.list.length} correctly.</p>${s.missed.map(j=>`<p>${esc(s.u.questions[j].prompt)}</p><p class="tip">${esc(s.u.questions[j].why)}</p>`).join('')}
 <div class="actions">${s.missed.length?btn('retryQ','Retry missed',s.i,'primary'):''}
 ${won&&s.i<11?btn('fly','Fly next mission',s.i+1,'primary'):''}${btn('lab','Open lab',s.i)}${btn('home','Missions')}</div>`,home)
}
function route(){
 const match=location.hash.match(/^#(lab|learn|fly|quiz)\/(\d{1,2})(?:\/([1-4]))?$/)
 if(!match||Number(match[2])<1||Number(match[2])>12){home();return}
 const i=Number(match[2])-1
 if(match[1]==='learn')learn(i)
 else if(match[1]==='lab')openLab(i,Number(match[3]||1)-1)
 else start(i,match[1])
}
function openLab(i,k=0){
 leave()
 locationFor('#lab/'+pad(i+1)+(i<6?'':'/'+(k+1)))
 lab(main,i,i<6?0:k,data.tracks[i],save,units[i].title,dialog,close)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]')
 if(!b)return
 const {act,id,part}=b.dataset,i=Number(id)
 switch(act){
   case 'audio':data.sound=!data.sound;audioLabel();sound('correct');save();break
   case 'report':report();break
   case 'help':help();break
   case 'csv':exportCSV();break
   case 'reset':dialog('Switch learner?','<p>This clears only the Chapter 9–10 progress and drafts in this browser. Export your results first.</p>'+btn('report','Cancel')+' '+btn('confirm','Clear this edition'),home);break
   case 'confirm':forgetClass();data=fresh();save();audioLabel();home();break
   case 'home':home();break
   case 'jump':$('#chapter'+i).scrollIntoView();break
   case 'learn':learn(i);break
   case 'quiz':case 'retryQ':case 'fly':start(i,act);break
   case 'lab':openLab(i,Number(part||0));break
   case 'dismiss':dismiss();break
   case 'pause':pause();break
   case 'auto':flight.auto=!flight.auto;b.textContent='Auto-fire '+(flight.auto?'on':'off');b.blur();break
   case 'skip':if(flight?.live&&!flight.boss){flight.drops=[];flight.next=flight.t+6.4;question()}break
   case 'next':next();break
 }
})
window.addEventListener('hashchange',route)
audioLabel()
route()
