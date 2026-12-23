import {createClassroom} from './classroom.mjs'
import {missions,rounds,bonusStart,accepts} from './missions.mjs'
import {panorama,sprite} from './art.mjs'
import {units,newStudy,stats,studyCSV,studyUI} from './study.mjs'
import {Flight} from './flight.mjs'
const $=s=>document.querySelector(s), main=$('#main'), modal=$('#modal')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pad=i=>String(i).padStart(2,'0')
const btn=(a,t,cls='',id='')=>'<button class="'+cls+'" data-act="'+a+'" data-id="'+id+'">'+t+'</button>'
const totalGaps=rounds.reduce((n,m)=>n+m.questions.length,0)
const study=studyUI({main,btn,esc,dialog,missions})
const fresh=()=>({study:newStudy(),level:1,sound:false,tracks:rounds.map(()=>({done:[],first:[],draft:'',boss:false,pass:0,total:0}))})
let data=fresh(), mode='home',id=0,session=null,flight=null,closeAction=null,timeToast,requests=0,soundContext
const cache='algocore-code-squadron-0478-v1'
try{
 const saved=JSON.parse(localStorage.getItem(cache))
 // Stable indices keep six-round saves, original lab drafts and first attempts intact.
 if(Array.isArray(saved?.tracks)&&saved.tracks.length<=rounds.length){
   const study=newStudy()
   if(Array.isArray(saved.study?.tracks)){
     const last=saved.study.last
     if(Number.isInteger(last)&&last>=0&&last<units.length*2)study.last=last
     for(const [i,t] of study.tracks.entries()){
       const record=saved.study.tracks[i]
       if(!record)continue
       t.boss=record.boss===true
       for(const key of ['first','done']){
         if(Array.isArray(record[key]))t[key]=record[key].slice(0,units[i].questions.length).map(x=>typeof x==='boolean'?x:null)
       }
     }
   }
   data={...data,...saved,study,tracks:data.tracks.map((t,i)=>({...t,...saved.tracks[i]}))}
 }
}catch{}
function track(){return session?.theory?data.study.tracks[id]:data.tracks[id]}
function subject(){return session?.theory?units[id]:rounds[id]}
function library(n){
 leave('#theory'+(n==null?'':'/'+pad(n+1)))
 if(n==null){mode='study';study.overview(data.study)}
 else {mode='lesson';data.study.last=n;save();study.lessonView(n)}
}
function studyAnswer(ok){
 const s=session,t=track(),k=s.questions[s.n]
 s.answered=true
 if(t.first[k]==null)t.first[k]=ok
 t.done[k]=ok
 if(ok)reward()
 else{s.streak=0;s.wrong.push(k)}
 sound(ok?'correct':'bad')
 save()
 if(flight)hud()
}
function reward(){
 session.first++
 session.streak++
 if(flight){
   flight.power=Math.min(5,flight.power+1)
   if(session.streak%5===0)flight.lives=Math.min(6,flight.lives+1)
 }
}
function save(){try{localStorage.setItem(cache,JSON.stringify(data))}catch{toast('Trình duyệt không lưu được tiến độ. Hãy sao chép mã trước khi thoát.')}}
function toast(s){clearTimeout(timeToast);$('#toast').textContent=s;timeToast=setTimeout(()=>$('#toast').textContent='',3300)}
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
 $('#audio').setAttribute('aria-label',data.sound?'Tắt âm thanh':'Bật âm thanh')
}
const count=t=>t.done.filter(Boolean).length
const first=t=>t.first.filter(x=>x===true).length
const segments=t=>'<div class="segments" aria-label="'+count(t)+' trên 6">'+Array.from({length:6},(_,k)=>'<i class="'+(t.done[k]?'good':t.first[k]===false?'miss':'')+'"></i>').join('')+'</div>'
function close(){closeAction=null;if(modal.open)modal.close()}
function dialog(title,body,onClose=null){
 closeAction=onClose
 modal.innerHTML='<div class="mhead"><h2 id="dlgTitle">'+title+'</h2>'+btn('dismiss','×','icon')+'</div>'+body
 modal.querySelector('.icon').setAttribute('aria-label','Đóng')
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function dismiss(){const handler=closeAction;close();handler?.()}
modal.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
function leave(route=''){
 if(route!==location.hash&&(route||location.hash.startsWith('#theory')))history.replaceState(null,'',route||location.pathname+location.search)
 requests++;classroom.stop?.();close();flight?.destroy();flight=null;session=null;window.scrollTo(0,0)
}
const debrief=[
 ['If exactly 84 loaves remain over seven days, should the order change? Why?','84 / 7 = 12. Giữ nguyên đơn vì điều kiện là lớn hơn 12. Hỏi tiếp nếu có 85 chiếc.'],
 ['If one more bag is rejected after exactly 10 failures, what changes?','10/200 là 5%, máy tiếp tục. 11/200 là 5,5%, máy dừng. Hãy giải thích cả hai đầu mút 495 và 505.'],
 ['Why would starting High at zero give a wrong answer? What happens when the maximum occurs twice?','Ngày toàn nhiệt độ âm sẽ không cập nhật High. Lấy Temp[1] và chỉ đổi khi lớn hơn hẳn để giữ lần đầu.'],
 ['Why can the enquiry stop at the first match, but the report must keep looking for joint leaders?','Mã chạy là duy nhất nên tìm được là dừng. Nhiều người có thể cùng đạt số vòng cao nhất nên báo cáo phải xét đủ 120 người.'],
 ['What happens if the interval contains just one ticket?','Left = Right vẫn còn một ứng viên. Đối chiếu Target với Ticket[Mid], không đối chiếu với chỉ số.'],
 ['Which value must reset for each student? Which variables must survive across rows?','Total trở về 0 mỗi khi chuyển dòng. Các biến đếm xếp loại giữ nguyên suốt lớp.']
]
function refresh(){
 const footer=$('#class-info'),buttons=$('#class-controls')
 if(footer)footer.innerHTML=classroom.footer()
 if(buttons)buttons.innerHTML=classroom.controls(id)
}
const classroom=createClassroom({$,btn,dialog,esc,close,toast,refresh,run})
function home(){
 leave();mode='home'
 const next=data.tracks.slice(0,4).findIndex(t=>!t.boss)
 const target=next<0?0:next
 main.innerHTML=`<section class="hero"><canvas aria-hidden="true" id="sky"></canvas><div class="hero-copy">
   <div class="kicker">IGCSE &nbsp; / &nbsp; PAPER 2 &nbsp; • &nbsp; ALGORITHMS</div>
   <h1>CODE <em>SQUADRON</em></h1>
   <p>Ôn pseudocode từ cơ bản đến mảng 2D. Học 24 bài lý thuyết, luyện ${totalGaps} câu điền mã và tự viết ${missions.length} chương trình.</p>
   <div class="actions">${btn('study','Ôn lý thuyết','primary')}${btn('campaign','▶ &nbsp; '+(target?'Tiếp chặng '+pad(target+1):'Bay ôn 30 phút'),'',target)}${btn('extra','Chặng 07–12 ↓')}${btn('choose','&lt;/&gt; &nbsp; Tự viết mã')}</div>
 </div></section>
 <div class="titleline"><div class="row"><h2>Chọn nhiệm vụ</h2><span class="subtle">${data.tracks.reduce((a,t)=>a+count(t),0)} / ${totalGaps} câu</span></div>
 <div class="row"><label for="level" class="minor">Độ khó khi bay</label><select id="level">${['Luyện tập','Tiêu chuẩn','Thử thách'].map((s,k)=>'<option value="'+k+'" '+(data.level===k?'selected':'')+'>'+s+'</option>').join('')}</select></div></div>
 <section class="missions">${rounds.map((m,i)=>{
   const t=data.tracks[i]
   return `${i===bonusStart?'</section><div class="titleline" id="extra" tabindex="-1"><h2>Chặng 07–12 · Vận dụng</h2><span class="minor">Dữ liệu mới · 6 câu mỗi chặng · Có thể bay liên tiếp</span></div><section class="missions">':''}<article class="card ${t.boss?'done':''}"><div class="row"><canvas class="glyph" aria-hidden="true" width="54" height="54"></canvas>
    <div class="info"><div class="kicker" style="color:${m.colour}">${pad(i+1)} / ${m.group}${t.boss?' · ★':''}</div>
    <h3>${m.title}</h3><div class="desc">${m.topic}</div></div>
    ${btn('fly','▶','icon',i)}</div>
    <div class="row">${segments(t)}<span class="small">${count(t)}/6</span></div>
    <div class="tabs">${btn('practice','Điền mã','',i)}${btn('lab',t.total?'Test '+t.pass+'/'+t.total:t.draft?'Viết tiếp':'Tự viết mã','',i)}</div>
   </article>`
 }).join('')}</section>
 <div class="between endnote wrap"><span>Mảng bắt đầu từ 1 &nbsp;·&nbsp; Đề tiếng Anh &nbsp;·&nbsp; Phản hồi tiếng Việt</span><span id="class-info">${classroom.footer()}</span></div>`
 panorama($('#sky'))
 document.querySelectorAll('.card').forEach((e,i)=>{
   const m=rounds[i]
   sprite(e.querySelector('canvas').getContext('2d'),m.icon,27,27,4,m.colour)
   e.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-label',['Bay','Điền mã','Tự viết mã'][j]+' · '+m.title))
 })
 $('#level').onchange=e=>{data.level=Number(e.target.value);save()}
}
function help(){
 const resume=flight?.live
 if(resume)flight.freeze()
 dialog('Cách chơi',`<p><b>Ôn lý thuyết</b> gồm 24 bài và 72 câu trắc nghiệm riêng. Chọn bài để chạy ví dụ từng bước rồi tự kiểm tra 3 câu. Mỗi chặng ghép hai bài thành 6 câu. Khi bay, trả lời đúng để nâng hỏa lực. Có thể quay lại các câu sai trong mục lục.</p><p><b>Bay ôn 30 phút</b> &nbsp; Lộ trình gợi ý cho lớp 1:1. Bốn chặng đầu, mỗi chặng 6 câu và một boss. Đồng hồ chỉ giúp theo dõi thời gian, không tự nộp bài. Chặng 05–06 dành cho tìm kiếm nhị phân và bảng điểm. Chặng 07–12 có sáu tình huống mới. Bấm ▶ ở chặng 07 để bay liên tiếp qua nhóm này hoặc chọn Điền mã để ôn trực tiếp. Mỗi chặng có đề tự viết riêng. Chọn Tự viết mã để làm bài và kiểm tra trên máy hoặc chấm bằng AI qua mã lớp.</p><p>Gợi ý mỗi chặng 5 phút bay và điền mã, 2 phút giải thích sau boss. Dành 2 phút cuối xem kết quả. Tổng thời gian dự kiến 30 phút.</p>
 <p><b>Lái máy bay</b> bằng phím mũi tên, WASD hoặc kéo trên vùng biển. Game tự bắn, có thể tắt và giữ Space. P hoặc Esc để tạm dừng. Nhặt dấu + để mở câu hỏi. Nếu bỏ lỡ, game vẫn dừng để ôn.</p>
 <p>Mỗi câu đúng lần đầu nâng thêm một luồng đạn, tối đa 5. Đúng 5 câu liên tiếp thêm một mạng. Trúng đạn mất một mạng và trở lại 1 luồng. Đạt ít nhất 5/6 lần đầu sẽ gặp boss tiêu chuẩn. Có thể đấu lại boss mà không mất bài làm.</p>
 <p><b>Đấu boss</b> &nbsp; Phá cả hai ụ súng màu vàng ở cánh để mở khóa lõi. Khi hai dấu ngắm màu cam xuất hiện cạnh máy bay, hãy đổi vị trí. Từ chặng 3, khi thấy vạch đứt và dấu chấm than, hãy bay ngang ra khỏi vùng ngắm trước khi tia đỏ bắn xuống.</p>
 <p><b>Điền mã</b> mở thẳng câu hỏi. Đọc dữ kiện ngay trên đoạn mã. Khi sai, dùng gợi ý để thử lại hoặc chọn xem đáp án. Kết quả ghi riêng lần đầu và số câu đã tự hoàn thành.</p>
 <p><b>Tự viết mã</b> mở trình soạn thảo trống. Dùng ← hoặc &lt;-, chỉ số từ 1. Mỗi lần chạy sẽ thử nhiều bộ dữ liệu tại máy. Mở “Cú pháp” để xem các lệnh được hỗ trợ.</p>
 <p>${classroom.help}</p><p class="minor">Đổi học viên? Mở Kết quả để xuất báo cáo rồi xoá tiến độ trên trình duyệt này.</p>`,resume?()=>flight?.resume():null)
}
function choose(){
 dialog('Tự viết từ đầu','<div class="actions">'+missions.map((m,i)=>btn('lab',pad(i+1)+' · '+m.title,'',i)).join('')+'</div><p class="minor">Các bài tập trung vào phần lập trình của đề. Dữ liệu đầu vào đã có sẵn.</p>')
}
function report(){
 const resume=flight?.live
 if(resume)flight.freeze()
 const review=stats(data.study)
 dialog('Kết quả luyện tập',`<h3>Lý thuyết pseudocode</h3>
 <p>${review.score}/${review.total} câu đúng ở lần trả lời gần nhất · ${review.weak} câu cần ôn · ${review.boss}/12 boss</p>
 <div class="actions">${btn('study','Ôn lý thuyết','mini')}${btn('studyCSV','CSV lý thuyết','mini')}</div>
 <hr><h3>Điền mã và tự viết</h3><p class="minor">Trên trình duyệt này · Cột “Lần đầu” ghi số câu đúng ngay lần thử đầu tiên. Cột “Đã giải” tính cả các câu đã sửa.</p>
 <div class="data"><table><thead><tr><th>Chặng</th><th>Lần đầu</th><th>Đã giải</th><th>Test mã</th><th>Boss</th></tr></thead><tbody>${data.tracks.map((t,i)=>'<tr><td>'+rounds[i].title+'</td><td>'+first(t)+'/6</td><td>'+count(t)+'/6</td><td>'+(t.total?t.pass+'/'+t.total:'—')+'</td><td>'+(t.boss?'★':'—')+'</td></tr>').join('')}</tbody></table></div>
 <p class="minor">Chọn một nội dung để luyện lại các câu đã sai hoặc chưa làm.</p>
 <div class="actions">${rounds.map((m,i)=>data.tracks[i].first.some(v=>v===false)||count(data.tracks[i])<6?btn('review',m.topic,'mini',i):'').join('')||'Đã giải đủ '+totalGaps+' câu.'}</div>
 <hr><div class="actions">${btn('download','Lưu báo cáo CSV','primary')}${btn('reset','Đổi học viên')}</div>`,resume?()=>flight?.resume():null)
}
function download(){
 const csv=['Mission,First try correct,Attempted,Completed,Tests passed,Total tests,Boss cleared,Questions to revisit',...data.tracks.map((t,i)=>[rounds[i].title,first(t),t.first.filter(x=>x!=null).length,count(t),t.pass,t.total,t.boss,rounds[i].questions.map((q,k)=>t.first[k]!==true?k+1:'').filter(Boolean).join(' ')].join(','))].join('\r\n')
 downloadCSV(csv,'Code-Squadron.csv')
}
function downloadCSV(csv,name){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv'}));link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
function brief(m){
 return `<section lang="en" class="brief panel"><div class="between"><div class="kicker">${m.group} · ${m.marks?m.marks+' marks':'Practice Q'+pad(id+1)}</div><span class="subtle">1-based</span></div>
 <p>${esc(m.story)}</p>
 ${m.example?'<h3>Example data</h3>':''}<pre>${esc(m.sample)}${m.input?'\n\nINPUT   '+esc(m.input):''}</pre>
 <h3>Write pseudocode</h3><ol>${m.tasks.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol>
 <p class="tip"><b>Output order for tests</b><br>${esc(m.output)}</p>
 ${m.example?'<h3>Example output</h3><pre>'+esc(m.example)+'</pre><p>Write a general solution. The tests use different data.</p>':''}
 <p>Use the given array names. Add comments. Do not enter the array data.</p>
 <details lang="vi"><summary>Cú pháp và cách chạy</summary>
 <p>Đây là phần viết chương trình. Các đề Practice là bài luyện tập của AlgoCore. Kiểm thử tự động đối chiếu đầu ra theo thứ tự quy định, không phải điểm thi.</p>
 <p>Mỗi lệnh một dòng. Dùng dấu nháy kép cho chuỗi, <code>//</code> cho ghi chú, <code>←</code> hoặc <code>&lt;-</code> cho phép gán. Biến số đơn được tạo khi gán. Mảng cho sẵn chỉ đọc, từ vị trí 1.</p>
 <pre>DECLARE X : INTEGER\nX ← 0\nFOR I ← 1 TO N\n    X ← X + A[I]\nNEXT I\nOUTPUT X</pre>
 <p>Hỗ trợ IF / THEN / ELSE / ENDIF lồng nhau, FOR / NEXT, WHILE / ENDWHILE, REPEAT / UNTIL, INPUT, OUTPUT, AND, OR, NOT, DIV, MOD, ROUND, INT, ABS. Chưa có PROCEDURE, FUNCTION hoặc CASE.</p>
 <p>Mỗi giá trị xuất nên là một đối số riêng. Nhãn kết thúc bằng dấu hai chấm như <code>OUTPUT "Total: ", Total</code>. Nếu cách trình bày khác quy ước, hãy xem kết quả thật ở mỗi test.</p>
 </details></section>`
}
function lab(index){
 leave();mode='lab';id=index;const m=missions[id]
 main.innerHTML=`<div class="titleline"><div class="row">${btn('home','‹','icon')}<h2>${pad(id+1)} &nbsp; ${m.title}</h2></div>${btn('practice','Ôn bằng điền mã','mini',id)}</div>
 <div class="lab">${brief(m)}<section class="panel board">
 <div class="toolbar"><span class="tag">Pseudocode</span>${['←','≤','≥','<>'].map(s=>btn('insert',esc(s),'',s)).join('')}${btn('clear','Xoá mã','mini')}</div>
 <div id="editor"><pre id="lines" aria-hidden="true">1</pre><textarea wrap="off" id="code" aria-label="Bài làm pseudocode" placeholder="// Viết bài làm tại đây" maxlength="10000" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea></div>
 <div class="runrow">${btn('run','▶ &nbsp; Chạy kiểm thử','primary')}<span id="class-controls" class="row wrap">${classroom.controls(id)}</span><span id="saved" class="minor">Ctrl + Enter</span></div><div id="tests" aria-live="polite"></div>
 </section></div>`
 const code=$('#code');code.value=track().draft
 const lines=()=>{$('#lines').textContent=code.value.split('\n').map((_,k)=>k+1).join('\n');$('#lines').scrollTop=code.scrollTop}
 lines()
 code.onscroll=()=>$('#lines').scrollTop=code.scrollTop
 code.oninput=()=>{
   requests++;lines();Object.assign(track(),{draft:code.value,pass:0,total:0})
   save();$('#tests').textContent='';$('#saved').textContent='Đã lưu nháp'
 }
 code.onkeydown=e=>{
   if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run(false);return}
   if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();insert('    ')}
   if(e.key==='Enter'){
     const row=code.value.slice(0,code.selectionStart).split('\n').at(-1)
     const indent=row.match(/^\s*/)[0]+(/^\s*(FOR |WHILE |REPEAT|IF |ELSE|THEN)/i.test(row)?'    ':'')
     if(indent){e.preventDefault();insert('\n'+indent)}
   }
 }
 if(innerWidth>760)code.focus({preventScroll:true})
}
function insert(value){
 const code=$('#code');code.focus()
 code.setRangeText(value,code.selectionStart,code.selectionEnd,'end')
 code.dispatchEvent(new Event('input'))
}
async function run(ai){
 const code=$('#code').value,out=$('#tests')
 if(!code.trim()){out.innerHTML='<p class="warn">Viết mã trước khi kiểm tra.</p>';$('#code').focus();return}
 const seq=++requests,old=out.innerHTML
 out.innerHTML='<span class="minor">'+(ai?'AI đang xem cách giải…':'Đang chạy tại máy…')+'</span>'
 try{
   const a=await classroom.evaluate(id,code,ai)
   if(seq!==requests)return
   if(a.failure){out.innerHTML='<p class="warn">'+esc(a.failure)+'</p>'+(ai?old:'');return}
   const ok=a.passed===a.total
   Object.assign(track(),{pass:a.passed,total:a.total});save()
   sound(ok?'correct':'bad')
   out.innerHTML=`<div class="between wrap"><h3 class="${ok?'good':'warn'}">${a.passed} / ${a.total} kiểm thử đạt</h3>${btn('focus','Sửa bài','mini')}</div>
   ${a.error?'<p class="warn">'+esc(a.error)+'</p>':''}
   ${a.answer?'<div class="ai"><b>✦ Nhận xét AI · tham khảo</b>'+['assessment','strength','issue','next_step'].map((f,i)=>'<p><b>'+['Đánh giá','Điểm tốt','Cần xem lại','Thử tiếp'][i]+'</b> &nbsp; '+esc(a.answer[f])+'</p>').join('')+'</div>':''}
   <p class="minor">${ok?'Đạt các dữ liệu thử. Hãy kiểm tra lại cách dùng thuật toán và comments.':'Kiểm tra thứ tự OUTPUT, chỉ số mảng và các giới hạn. Kết quả là gợi ý để sửa bài.'}</p>
   ${a.cases.map(t=>'<div class="test"><b class="'+(t.ok?'good':'warn')+'">'+(t.ok?'✓ ':'× ')+esc(t.name)+'</b>'+(t.issue?'<p>'+esc(t.issue)+'</p>':'')+(t.preview?'<details><summary>OUTPUT của bạn</summary><pre>'+esc(t.preview)+'</pre></details>':'')+'</div>').join('')}`
   out.scrollIntoView({block:'nearest'})
 }catch{if(seq===requests)out.textContent=classroom.failure}
}
const elapsed=()=>{
 const t=Math.max(0,Math.floor((Date.now()-session.start)/1000))
 return pad(Math.floor(t/60))+':'+pad(t%60)
}
setInterval(()=>{if(session&&$('#time'))$('#time').textContent=elapsed()},500)
function start(index,kind,carry=null){
 leave();id=index;mode=kind
 const theory=kind.startsWith('theory')
 const onlyLesson=kind==='theoryCheck'?id:null
 if(onlyLesson!=null)id=Math.floor(onlyLesson/2)
 const m=theory?units[id]:rounds[id]
 const quiz=theory?kind!=='theoryFly':kind==='practice'||kind==='review'
 const questions=m.questions.map((_,i)=>i).filter(i=>{
   if(onlyLesson!=null)return m.questions[i].lesson===onlyLesson
   if(kind==='theoryWrong')return data.study.tracks[id].done[i]===false
   return kind!=='review'||track().first[i]!==true||!track().done[i]
 })
 session={questions,theory,
   n:0,first:0,streak:carry?.streak||0,wrong:[],errors:0,assisted:false,answered:false,quiz,start:carry?.start||Date.now()}
 if(!session.questions.length)session.questions=[0,1,2,3,4,5]
 if(quiz&&theory){
   main.innerHTML='<div class="panel rules"><h2>'+esc(m.title)+'</h2><p>'+esc(m.topic)+'</p></div>'
   question();return
 }
 if(quiz){
   main.innerHTML='<div class="titleline"><h2>'+esc(m.title)+'</h2>'+btn('home','Chọn chặng')+'</div><section lang="en" class="brief panel"><p>'+esc(m.story)+'</p><pre>'+esc(m.sample)+'</pre></section>'
   question();return
 }
 main.innerHTML=`<section class="flight"><div class="playbox"><div id="hud"></div><canvas id="game" width="240" height="360" tabindex="0" aria-label="Vùng bay. Dùng phím mũi tên hoặc kéo. P để tạm dừng."></canvas></div>
 <aside class="panel side"><span class="kicker">Chặng ${pad(id+1)} &nbsp; / &nbsp; ${m.group}${kind==='campaign'?' · 30 PHÚT':''}</span><h2>${m.title}</h2>
 <div id="flightInfo"></div>
 <p class="minor">Lái bằng mũi tên, WASD hoặc kéo. Đổi hướng để né đạn ngắm. Nhặt dấu <b class="good">+</b> để ${theory?'trả lời câu lý thuyết':'điền mã'}. Giữ Space khi tắt tự bắn.</p>
 <div class="actions">${btn('skip','Mở câu tiếp','primary')}${btn('auto','Tự bắn ✓')}${btn(theory?'study':'home','Thoát')}</div>
 </aside></section>`
 flight=new Flight($('#game'),m.rank??id,data.level,{hud,sound,quiz:question,win,lose,pause},carry||{})
 hud();$('#game').focus({preventScroll:true})
 if(!carry&&innerWidth<760)main.scrollIntoView()
}
function hud(){
 if(!flight)return
 const b=flight.boss
 $('#hud').innerHTML='<span class="hearts" aria-label="'+flight.lives+' mạng">'+'♥'.repeat(flight.lives)+'</span><span>⚡ ×'+flight.power+'</span><span id="time" class="timer">'+elapsed()+'</span>'+btn('pause','Ⅱ')
 $('#flightInfo').innerHTML='<div class="between"><b>'+(b?(b.hard?'Boss nâng cao':'Boss tiêu chuẩn'):(session.theory?'Lý thuyết ':'Điền mã ')+session.n+'/6')+'</b><span class="good">'+session.first+' đúng lần đầu</span></div><p>'+subject().topic+'</p>'+segments(track())+'<hr><div class="minor">Chuỗi đúng '+session.streak+' &nbsp; / &nbsp; 5 câu thêm một mạng</div>'
 if(b)$('#flightInfo').innerHTML+='<p class="good">Pha '+b.phase+'/3 · '+(b.phase===3?'Lõi đã mở':b.phase===2?'Bắn ụ vàng còn lại':'Phá hai ụ vàng ở cánh')+'</p>'
 $('[data-act="skip"]').hidden=!!b
}
function pause(){
 if(!flight?.live)return
 flight.freeze()
 dialog('Tạm dừng','<p>'+subject().title+' · '+elapsed()+'</p><div class="actions">'+btn('resume','Bay tiếp','primary')+btn('home','Về căn cứ')+'</div>',()=>flight?.resume())
}
function current(){return subject().questions[session.questions[session.n]]}
function question(){
 flight?.freeze();sound('get')
 const s=session,q=current(),m=subject()
 s.errors=0;s.answered=false;s.assisted=false
 if(s.theory){study.quiz(s,q,studyAnswer,exitQuiz);return}
 const [a,b]=q.code.split('_')
 dialog(m.title,`<div class="between"><span class="kicker">Câu ${s.n+1} / ${s.questions.length}</span><span class="minor">Mảng từ 1</span></div>
 <div class="given"><b class="kicker">Dữ kiện</b><div id="given" lang="en">${esc(q.given)}</div></div>
 <p id="prompt" lang="en">${esc(q.prompt)}</p>
 <form id="gap"><pre class="gapcode" lang="en">${esc(a)}<input type="text" id="blank" aria-label="Điền phần còn thiếu" aria-describedby="prompt given" style="width:${Math.min(18,Math.max(6,q.answers[0].length+3))}ch" placeholder="…" required autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="off" maxlength="70">${esc(b)}</pre>

 <div id="outcome" role="status"></div><div id="quizactions" class="actions"><button type="submit" class="primary">Kiểm tra ↵</button><span class="minor">Nhập phần còn thiếu</span></div></form>
 <details><summary>Xem toàn bộ tình huống</summary><p lang="en">${esc(m.story)}</p><pre lang="en">${esc(m.sample)}</pre></details>`,()=>exitQuiz())
 $('#gap').onsubmit=e=>{e.preventDefault();if(!s.answered)answer(false)}
 $('#blank').focus()
}
function exitQuiz(){
 if(session.theory){
   dialog('Rời câu hỏi?',`<p>Đáp án đã chọn được lưu trên máy.</p><div class="actions">${btn('backQuiz','Tiếp tục','primary')}${btn('study','Mục lục')}</div>`,()=>backQuiz())
   return
 }
 dialog('Rời câu hỏi?',`<p>Các câu đã làm được lưu trên máy. Lần bay mới bắt đầu lại từ đầu chặng.</p><div class="actions">${btn('backQuiz','Tiếp tục','primary')}${btn('home','Về căn cứ')}</div>`,()=>backQuiz())
}
function backQuiz(){
 const s=session,errors=s.errors,was=s.answered
 if(was){nextQuestion();return}
 question();s.errors=errors
}
function answer(show){
 const s=session,k=s.questions[s.n],q=current(),t=track(),box=$('#blank')
 if(s.answered)return
 const ok=!show&&accepts(q,box.value)
 if(!s.errors){
   if(t.first[k]==null)t.first[k]=ok
   if(ok){
     reward()
   }else{s.streak=0;s.wrong.push(k)}
 }
 if(!ok&&!show){
   s.errors++;save();sound('bad')
   $('#outcome').innerHTML='<p class="warn">Chưa đúng. Thử lại phần trống.</p><p class="tip"><b>Gợi ý</b> · '+esc(q.hint)+'</p>'
   $('#quizactions').innerHTML='<button class="primary" type="submit">Thử lại ↵</button><button id="reveal" type="button">Xem đáp án</button>'
   $('#reveal').onclick=()=>answer(true)
   box.select();return
 }
 if(ok)t.done[k]=true
 save();s.answered=true;box.disabled=true
 box.value=q.answers[0];sound(ok?'correct':'get')
 $('#outcome').innerHTML='<p class="'+(ok?'good':'warn')+'"><b>'+(show?'Đã xem đáp án · cần luyện lại':s.errors?'Đã sửa đúng':'Chính xác!')+'</b></p><p>'+esc(q.why)+'</p>'
 $('#quizactions').innerHTML='<button type="button" class="primary" data-act="next">'+(s.n+1<s.questions.length?(flight?'Bay tiếp':'Câu tiếp'):(flight?'Đến boss':'Xem kết quả'))+' →</button>'
 if(flight)hud()
 $('[data-act="next"]').focus()
}
function nextQuestion(){
 close();session.n++
 if(session.n===session.questions.length){
   if(!flight){summary(false);return}
   const hard=session.first<5
   const begin=()=>{flight.bossStart(hard);$('#game').focus({preventScroll:true})}
   dialog('Đối đầu boss',`<p>Bạn đúng ${session.first}/6 câu ngay lần đầu. Boss ${hard?'nâng cao':'tiêu chuẩn'} đang chờ. Bắn lần lượt hai ụ vàng ở cánh rồi ngắm lõi giữa. Mỗi ụ bị phá sẽ làm boss đổi cách tấn công.</p><p>${(subject().rank??id)>=2?'Khi thấy vạch đứt dọc có dấu !, bay sang bên trước khi tia đỏ bắn xuống.':'Đạn đỏ ngắm vào vị trí vừa đứng. Đổi hướng sau mỗi loạt bắn.'}</p><div class="actions">${btn('boss','Vào trận','primary')}${btn('home','Về căn cứ')}</div>`,begin)
 }else if(flight){hud();flight.afterQuiz(session.n);$('#game').focus({preventScroll:true})}
 else question()
}
function lose(){
 const boss=flight.boss
 dialog('Hết mạng','<p>Thử lại '+(boss?'trận boss với '+flight.boss.startPower+' luồng đạn như lúc vào trận':'từ vị trí hiện tại')+'. Các câu đã trả lời vẫn được giữ.</p><div class="actions">'+btn('retry','Thử lại','primary')+btn('home','Về căn cứ')+'</div>',home)
}
function retry(){
 close();flight.retry()
 hud();$('#game').focus({preventScroll:true})
}
function win(){
 track().boss=true;save();sound('win');summary(true)
}
function summary(won){
 if(session.theory){study.result(id,session,track(),won,()=>library());return}
 const s=session,m=rounds[id],follow=mode==='fly'&&id>=bonusStart&&id+1<rounds.length
 const next=mode==='campaign'&&id<3||follow
 const nextGap=mode==='practice'&&id+1<rounds.length
 const explain=m.debrief??debrief[id]
 const complete=won&&mode==='campaign'&&id===3
 dialog(complete?'Hoàn tất 4 chặng':won?'Đã hạ boss!':'Kết quả điền mã',`
  <div class="kicker">${rounds[id].title} · ${elapsed()}</div>
  <p>Đúng ngay lần đầu <b>${s.first}/${s.questions.length}</b>. Tổng số câu đã tự giải trong chặng <b>${count(track())}/6</b>.</p>${segments(track())}
  ${s.wrong.length?'<p>Cần ôn lại</p><ul>'+s.wrong.map(k=>'<li>'+esc(rounds[id].questions[k].why)+'</li>').join('')+'</ul>':'<p class="good">Đã đúng trọn lượt này.</p>'}
  ${won?'<div class="tip"><b>Ôn 1:1 · 2 phút</b><p lang="en">'+esc(explain[0])+'</p><details><summary>Kiểm tra cách giải thích</summary>'+esc(explain[1])+'</details></div><br>':''}
  <div class="actions">${next?btn('advance','Chặng kế tiếp →','primary'):''}${nextGap?btn('practice','Điền mã '+pad(id+2)+' →','primary',id+1):''}${btn('lab','Tự viết mã',next||nextGap?'':'primary',id)}${s.wrong.length?btn('review','Luyện lại','',id):''}${btn('home','Về căn cứ')}</div>`,home)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]')
 if(!b)return
 const a=b.dataset.act,i=Number(b.dataset.id)
 if(a==='home')home()
 if(a==='study')library()
 if(a==='lesson')library(i)
 if(a==='studyCSV')downloadCSV(studyCSV(data.study),'Code-Squadron-Theory.csv')
 if(['theoryCheck','theoryFly','theoryQuiz','theoryWrong'].includes(a))start(i,a)
 if(a==='lab')lab(i)
 if(a==='choose')choose()
 if(a==='extra'){$('#extra').focus();$('#extra').scrollIntoView({block:'start'})}
 if(['campaign','fly','practice','review'].includes(a))start(i,a)
 if(a==='audio'){data.sound=!data.sound;save();audioLabel();sound('correct');b.blur()}
 if(a==='report')report()
 if(a==='help')help()
 if(a==='download')download()
 classroom.action(a,id)
 if(a==='reset')dialog('Đổi học viên?','<p>Xoá toàn bộ bản nháp và kết quả trên trình duyệt này. Hãy lưu báo cáo và sao chép mã nếu cần giữ lại.</p><div class="actions">'+btn('report','Quay lại')+btn('resetYes','Xoá để bắt đầu lại')+'</div>',home)
 if(a==='resetYes'){data=fresh();save();audioLabel();home()}
 if(['dismiss','resume','boss'].includes(a))dismiss()
 if(a==='run')run(false)
 if(a==='focus')$('#code').focus()
 if(a==='clear')dialog('Xoá bản nháp?','<p>Thao tác này chỉ xoá bài đang mở.</p>'+btn('clearYes','Xoá bài này')+' '+btn('dismiss','Huỷ'))
 if(a==='clearYes'){close();$('#code').value='';$('#code').dispatchEvent(new Event('input'))}
 if(a==='insert')insert(b.textContent)
 if(a==='pause')pause()
 if(a==='retry')retry()
 if(a==='skip'&&flight?.live&&!flight.boss){flight.drops=[];flight.next=flight.t+6.4;question()}
 if(a==='auto'){flight.auto=!flight.auto;b.textContent='Tự bắn '+(flight.auto?'✓':'–');$('#game').focus({preventScroll:true})}
 if(a==='next')nextQuestion()
 if(a==='backQuiz'){close();backQuiz()}
 if(a==='advance')start(id+1,mode,{streak:session.streak,lives:flight.lives,power:flight.power,start:session.start})
})
audioLabel()
function openRoute(){
 const lesson=location.hash.match(/^#theory\/(\d{1,2})$/)
 if(lesson&&Number(lesson[1])>=1&&Number(lesson[1])<=units.length*2)library(Number(lesson[1])-1)
 else if(location.hash==='#theory')library()
 else home()
}
window.addEventListener('hashchange',openRoute)
openRoute()
