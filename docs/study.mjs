import {chapters,lessons} from './theory.mjs'
import {demoFor,variants} from './traces.mjs'

const pad=i=>String(i).padStart(2,'0')
export const units=chapters.map((c,i)=>{
 const pair=lessons.slice(i*2,i*2+2)
 return {...c,group:'Lý thuyết',rank:Math.floor(i/2),topic:pair.map(l=>l.title).join(' · '),
   questions:pair.flatMap((l,j)=>l.questions.map(q=>({...q,lesson:i*2+j})))}
})
export function newStudy(){
 return {last:null,tracks:units.map(()=>({first:[],done:[],boss:false}))}
}
const correct=t=>t.done.filter(Boolean).length
const errors=t=>t.done.filter(x=>x===false).length
export function stats(study){
 const sum=fn=>study.tracks.reduce((a,t)=>a+fn(t),0)
 return {score:sum(correct),weak:sum(errors),boss:sum(t=>Number(t.boss)),total:units.reduce((a,c)=>a+c.questions.length,0)}
}
export function studyCSV(study){
 const rows=study.tracks.map((t,i)=>[i+1,units[i].title,t.first.filter(Boolean).length,correct(t),t.boss,
   t.done.map((x,k)=>x===false?k+1:'').filter(Boolean).join(' ')])
 return [['Chapter','Topic','First correct','Latest correct','Boss','Retry'],...rows].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
}
export function studyUI({main,btn,esc,dialog,missions}){
 function overview(study){
   const {score,weak,boss,total}=stats(study)
   const last=study.last??0,review=study.tracks.findIndex(t=>errors(t))
   const chunks=units.map((u,i)=>{
     const t=study.tracks[i]
     const links=[i*2,i*2+1].map(n=>{
       const solved=t.done.slice(n%2*3,n%2*3+3).filter(Boolean).length
       return btn('lesson','<span>'+pad(n+1)+'</span><strong>'+lessons[n].title+'</strong><small>'+solved+'/3</small>','study-link',n)
     }).join('')
     return `<article class="panel topic" data-search="${esc([u.title,u.topic,...lessons.slice(i*2,i*2+2).flatMap(l=>[l.english,...l.rules])].join(' '))}">
       <div class="between"><span class="kicker">Chặng ${pad(i+1)}${u.extension?' · Mở rộng':''}</span><span class="minor">${t.boss?'★ Đã hạ boss · ':''}${correct(t)}/6</span></div>
       <h3>${u.title}</h3><div class="study-links">${links}</div>
       <div class="actions">${btn('theoryFly','▶ Bay ôn','fly-theory',i)}${btn('theoryQuiz','Ôn 6 câu','',i)}${errors(t)?btn('theoryWrong','Sửa '+errors(t)+' câu','warn',i):''}</div>
     </article>`
   })
   main.innerHTML=`<div class="study">
     <div class="between wrap"><span class="kicker">Code Squadron · 0478</span>${btn('home','Về căn cứ','mini')}</div>
     <section class="panel study-intro">
       <div><h2>Lý thuyết pseudocode</h2><p>24 bài từ cơ bản đến mảng 2D. Đọc quy tắc, chạy từng bước rồi thử sức với câu hỏi tiếng Anh hoặc bay đấu boss.</p>
       <div class="actions">${btn('lesson',study.last==null?'Bắt đầu bài 01':'Học tiếp bài '+pad(last+1),'primary',last)}
       ${weak?btn('theoryWrong','Sửa câu sai chặng '+pad(review+1),'',review):''}</div></div>
       <div class="study-totals"><b>${score} / ${total}</b> câu đúng ở lần làm gần nhất<progress max="${total}" value="${score}" aria-label="Số câu đúng"></progress>
       <span>${boss}/12 boss · ${weak} câu cần ôn</span></div>
     </section>
     <div class="titleline"><h2>Chọn chủ đề</h2><input type="search" aria-label="Tìm chủ đề" id="study-search" placeholder="Tìm IF, mảng, binary search…"></div>
     <div class="topic-grid">${chunks.join('')}</div><p id="no-topic" hidden>Không tìm thấy chủ đề. Thử một từ khóa ngắn hơn.</p>
     <p class="minor">Bài ôn do AlgoCore biên soạn theo Cambridge IGCSE Computer Science 0478 (2026–2028), mục 7–8 và hướng dẫn pseudocode, trang 35–48. Chặng 11 về binary search là phần mở rộng. Mọi ví dụ trong game dùng chỉ số từ 1.</p>
   </div>`
   const normal=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('đ','d')
   main.querySelector('#study-search').oninput=e=>{
     const query=normal(e.target.value.trim())
     let shown=0
     for(const el of main.querySelectorAll('.topic')){
       el.hidden=!normal(el.dataset.search).includes(query)
       if(!el.hidden)shown++
     }
     main.querySelector('#no-topic').hidden=!!shown
   }
 }
 function lessonView(n){
   const i=Math.floor(n/2),m=units[i],l=lessons[n],choices=variants(l.demo)
   const note=m.extension?'Mở rộng · Dùng cú pháp mảng, DIV và WHILE theo trang '+m.pages:'0478 · Trang '+m.pages
   const next=n+1<lessons.length?btn('lesson','Bài '+pad(n+2)+' →','',n+1):btn('study','Mục lục')
   const labs=m.labs?.map(id=>btn('lab',pad(id+1)+' · '+missions[id].title,'mini',id)).join('')||''
   main.innerHTML=`<div class="study">
     <div class="between wrap">${btn('study','‹ Mục lục','mini')}<span class="kicker">Chặng ${pad(i+1)} · Bài ${pad(n+1)}/24</span></div>
     <div class="lesson-heading"><h2>${l.title}</h2><span lang="en">${esc(l.english)}</span></div>
     <div class="lesson-columns">
       <section class="panel rules"><h3>Ghi nhớ</h3><ol>${l.rules.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol>
         <div class="tip"><b class="warn">Lưu ý</b><p>${esc(l.trap)}</p></div>
         <p class="minor">${note}</p>
       </section>
       <section class="panel walkthrough">
         <h3>Chạy từng bước</h3>
         <p class="minor trace-hint">Dự đoán giá trị tiếp theo rồi bấm Bước tiếp. Dòng sáng cho biết bước đang xét.</p>
         <div class="trace-controls">${choices.length?`<select aria-label="Đổi dữ liệu" id="scenario">${choices.map((v,k)=>'<option value="'+k+'">'+v+'</option>').join('')}</select>`:''}
         ${['ascending','descending','linear'].includes(l.demo)?'<form id="pick-target"><label>Target <input id="target" type="number" min="-9999" max="9999" step="1" required></label><button type="submit" class="mini">Tìm thử</button></form>':''}</div>
         <pre id="trace-code" lang="en" aria-label="Ví dụ pseudocode"></pre>
         <div id="trace-grid"></div>
         <div class="trace-info" aria-live="polite"><b id="trace-state"></b><div id="trace-reason"></div></div>
         <div class="between trace-buttons"><button id="trace-back">‹ Lùi</button><span id="trace-pos"></span><button id="trace-next">Bước tiếp ›</button></div>
         <details class="trace-log">
           <summary>Bảng truy vết đến bước hiện tại</summary>
           <table><thead><tr><th scope="col">Bước</th><th scope="col">Dòng</th><th scope="col">Giá trị và kết quả</th></tr></thead><tbody id="trace-history"></tbody></table>
         </details>
       </section>
     </div>
     <div class="actions study-nav">${n?btn('lesson','← Bài trước','',n-1):''}${btn('theoryCheck','Tự kiểm tra 3 câu','primary',n)}${btn('theoryFly','▶ Bay ôn chặng '+pad(i+1),'',i)}${next}</div>
     ${labs?'<div class="actions related"><b>Tự viết mã</b>'+labs+'</div>':''}
   </div>`
   const el=id=>main.querySelector('#'+id)
   let demo,step
   function show(){
     const [line,values,why,grid]=demo.steps[step]
     el('trace-code').innerHTML=demo.code.split('\n').map((s,k)=>'<span '+(k+1===line?'class="active" aria-current="step"':'')+'><i aria-hidden="true">'+(k+1)+'</i><code>'+esc(s)+'</code></span>').join('')
     const code=el('trace-code'),active=code.querySelector('.active')
     if(active.offsetTop<code.scrollTop+6||active.offsetTop+active.offsetHeight>code.scrollTop+code.clientHeight-6){
       code.scrollTop=Math.max(0,active.offsetTop-(code.clientHeight-active.offsetHeight)/2)
     }
     el('trace-grid').innerHTML=grid?gridTable(grid):''
     el('trace-history').innerHTML=demo.steps.slice(0,step+1).map(([line,state],i)=>
       '<tr><td>'+(i+1)+'</td><td>'+line+'</td><td>'+esc(state)+'</td></tr>'
     ).join('')
     el('trace-state').textContent=values
     el('trace-reason').textContent=why
     el('trace-pos').textContent=(step+1)+' / '+demo.steps.length
     el('trace-back').disabled=step===0
     el('trace-next').textContent=step===demo.steps.length-1?'Chạy lại':'Bước tiếp ›'
   }
   function select(target){
     step=0
     demo=demoFor(l.demo,Number(el('scenario')?.value??0),target)
     if(el('target'))el('target').value=demo.target
     show()
   }
   if(el('scenario'))el('scenario').onchange=()=>select()
   if(el('pick-target'))el('pick-target').onsubmit=e=>{e.preventDefault();select(el('target').valueAsNumber)}
   el('trace-back').onclick=()=>{if(step>0)step--;show()}
   el('trace-next').onclick=()=>{step=(step+1)%demo.steps.length;show()}
   select()
 }
 function gridTable({cells,row,col,hot,lo,hi}){
   const matrix=cells.length>1
   const heads=cells[0].map((_,k)=>'<th scope="col">'+(k+1)+'</th>').join('')
   const rows=cells.map((values,r)=>{
     const body=values.map((x,j)=>{
       const k=j+1
       const active=matrix?((row||col)&&(!row||row===r+1)&&(!col||col===k)):hot.includes(k)
       const dim=!matrix&&(k<lo||k>hi)
       return '<td class="'+(active?'focus-cell':dim?'excluded':'')+'">'+x+'</td>'
     }).join('')
     return '<tr><th scope="row">'+(matrix?r+1:'A')+'</th>'+body+'</tr>'
   }).join('')
   return `<table aria-label="${matrix?'Bảng hàng và cột':'Chỉ số và giá trị'}"><thead><tr><th>${matrix?'R/C':'I'}</th>${heads}</tr></thead><tbody>${rows}</tbody></table>`
 }
 function quiz(s,q,onChoose,exitQuiz){
   const lesson=lessons[q.lesson]
   const order=[0,1,2]
   for(let i=2;i>0;i--){
     const j=Math.floor(Math.random()*(i+1))
     ;[order[i],order[j]]=[order[j],order[i]]
   }
   dialog(lesson.title,`<div class="between wrap"><span class="kicker">Lý thuyết · Câu ${s.n+1}/${s.questions.length}</span><span class="minor">Bài ${pad(q.lesson+1)}</span></div>
     <p class="study-prompt" lang="en">${esc(q.prompt)}</p>
     <div class="answers" lang="en">${order.map((k,j)=>'<button type="button"><b>'+('ABC'[j])+'</b><span>'+esc(q.options[k])+'</span></button>').join('')}</div>
     <div id="outcome" role="status"></div><div id="quizactions" class="actions"></div>`,exitQuiz)
   const buttons=document.querySelectorAll('#modal .answers button')
   buttons.forEach((b,j)=>{
     b.onclick=()=>{
       if(s.answered)return
       const ok=order[j]===0
       onChoose(ok)
       for(const item of buttons)item.disabled=true
       const right=buttons[order.indexOf(0)]
       right.classList.add('right')
       right.querySelector('b').textContent='✓'
       if(!ok){b.classList.add('wrong');b.querySelector('b').textContent='×'}
       document.querySelector('#outcome').innerHTML='<p class="'+(ok?'good':'warn')+'"><b>'+(ok?'Chính xác!':'Đáp án đúng · '+esc(q.options[0]))+'</b></p><p>'+esc(q.why)+'</p>'
       const last=s.n+1===s.questions.length
       document.querySelector('#quizactions').innerHTML=btn('next',s.quiz?(last?'Xem kết quả':'Câu tiếp'):(last?'Đến boss':'Bay tiếp'),'primary')
       document.querySelector('#quizactions button').focus()
     }
   })
   buttons[0].focus()
 }
 function result(i,s,t,won,back){
   const u=units[i],last=s.questions.at(-1),next=u.questions[last].lesson+1
   const mistakes=s.wrong.map(n=>u.questions[n])
   const nextLesson=next<lessons.length?btn('lesson','Học bài '+pad(next+1),'primary',next):''
   const nextFlight=i+1<units.length?btn('theoryFly','Bay chặng '+pad(i+2),'primary',i+1):''
   dialog(won?'Đã hạ boss lý thuyết!':'Kết quả lý thuyết',`<span class="kicker">Chặng ${pad(i+1)} · ${u.title}</span>
     <p>Lượt này đúng <b>${s.first}/${s.questions.length}</b> câu. Cả chặng có ${correct(t)}/6 câu đúng ở lần trả lời gần nhất.</p>
     ${mistakes.length?'<h3>Cần ôn lại</h3>'+mistakes.map(q=>'<p lang="en">'+esc(q.prompt)+'</p><p class="tip">'+esc(q.why)+'</p>').join(''):'<p class="good">Đã trả lời đúng cả lượt.</p>'}
     <div class="actions">${errors(t)?btn('theoryWrong','Sửa '+errors(t)+' câu','primary',i):''}${mistakes.length?btn('lesson','Đọc lại bài '+pad(mistakes[0].lesson+1),'',mistakes[0].lesson):''}
     ${won?nextFlight:nextLesson}${btn('study','Mục lục')}${btn('home','Về căn cứ')}</div>`,back)
 }
 return {overview,lessonView,quiz,result}
}
