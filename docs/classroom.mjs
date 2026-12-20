import {formatWork,label,downloadText} from './submission.mjs'
export function createClassroom({$,dialog,btn,toast,esc,close,run}){
 let worker=null,abort=null
 function stop(){
   if(worker){worker.terminate();worker=null;abort?.();abort=null}
 }
 function localTests(id,code){
   stop()
   return new Promise((resolve,reject)=>{
     const task=new Worker(new URL('./runner.mjs',import.meta.url),{type:'module'})
     worker=task
     const timer=setTimeout(()=>{if(worker===task)stop()},9000)
     abort=()=>{clearTimeout(timer);reject(Error('Tác vụ đã dừng.'))}
     task.onerror=()=>{if(worker===task)stop()}
     task.onmessage=({data})=>{
       clearTimeout(timer);task.terminate();worker=null;abort=null;resolve(data)
     }
     task.postMessage({id,code})
   })
 }

 const endpoint='https://algocore-squadron-grader.algocore-edu.chatgpt.site/v1/review'
 let active=false,pin='',device=''
 const storage='squadron-device-v1'
 function anonId(){
   if(device)return device
   try{device=localStorage.getItem(storage)||''}catch{}
   if(!/^[a-f0-9]{32}$/.test(device)){
     device=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
     try{localStorage.setItem(storage,device)}catch{}
   }
   return device
 }
 function ask(id){
   if(active){toast('Đang chờ AI phản hồi.');return}
   try{formatWork(id,$('#code').value)}catch(e){toast(e.message);return}
   dialog('Chấm bằng AI',`<form id="reviewform">
    <label for="pin"><b>Mã lớp từ giáo viên</b></label>
    <input id="pin" required class="pin" autocomplete="off" spellcheck="false" maxlength="18" placeholder="XXXX-XXXX-XXXX" value="${esc(pin)}">
    <p class="minor">Chỉ nhập mã lớp 12 ký tự. Không nhập khóa API hoặc mật khẩu.</p>
    <p class="tip">Bài làm và nội dung đề được gửi đến máy chủ chấm và OpenAI. Không gửi tên thật, thông tin cá nhân hay khóa bí mật. Mỗi yêu cầu sử dụng hạn mức của lớp.</p>
    <p>Tối đa 3 lượt/ngày trên trình duyệt này. Chạy kiểm thử trên máy được dùng không giới hạn.</p>
    <div id="pinmsg" role="alert" class="warn"></div>
    <div class="actions"><button type="submit" class="primary">Gửi bài để chấm</button><button type="button" data-act="dismiss">Huỷ</button></div></form>`)
   $('#pin').oninput=()=>{$('#pinmsg').textContent=''}
   $('#reviewform').onsubmit=e=>{
     e.preventDefault()
     const value=$('#pin').value.toUpperCase().replace(/[-\s]/g,'')
     if(!/^[A-Z2-9]{12}$/.test(value)){$('#pinmsg').textContent='Nhập đủ 12 ký tự. Chỉ dùng chữ cái A–Z và số 2–9, có thể thêm dấu gạch ngang.';return}
     pin=value;close();run(true)
   }
   $('#pin').focus()
 }
 async function evaluate(id,code,ai){
   const tests=await localTests(id,code)
   if(!ai)return tests
   if(active||!pin)return {failure:'Cần mã lớp hoặc chờ lượt chấm hiện tại.'}
   active=true
   const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),50000)
   try{
     const r=await fetch(endpoint,{method:'POST',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',signal:abort.signal,
       headers:{'Content-Type':'application/json'},body:JSON.stringify({id,code,pin,device:anonId(),consent:true})})
     const result=await r.json()
     if(r.status===403)pin=''
     if(!r.ok||!result.answer)return {failure:result.error||'Chưa nhận được nhận xét. Hãy chạy kiểm thử trên máy.'}
     return {...tests,answer:result.answer}
   }catch{return {failure:'Chưa nhận được phản hồi từ máy chủ. Kiểm tra kết nối rồi chạy kiểm thử miễn phí.'}}
   finally{clearTimeout(timeout);active=false}
 }
 function instructions(id){
   let payload
   try{payload=formatWork(id,$('#code').value)}catch(e){toast(e.message);return}
   dialog('Gửi bài cho giáo viên',`<p>Chọn cách gửi qua kênh riêng của lớp. Nếu tải tệp, hãy đính kèm tệp đó khi nhắn cho giáo viên.</p>
    <p class="tip">Chỉ có mã đề và phần bạn viết. Xoá tên thật, số điện thoại và thông tin riêng trước khi gửi. Giáo viên có thể sử dụng AI để nhận xét bài.</p>
    <details><summary>Xem nội dung sẽ gửi</summary><pre>${esc(payload)}</pre></details>
    <div class="actions">${btn('export','Tải bài .txt','primary')}${btn('copywork','Sao chép bài')}${navigator.share?btn('sharework','Chia sẻ…'):''}</div>
    <p class="minor" id="transfer" role="status">Bài chưa được gửi. Game không tự chuyển bài lên mạng.</p>`)
   const say=text=>{const e=$('#transfer');if(e)e.textContent=text}
   $('[data-act="export"]').onclick=()=>{downloadText(label(id)+'.txt',payload);say('Đã yêu cầu tải tệp. Hãy gửi tệp cho giáo viên.')}
   $('[data-act="copywork"]').onclick=async()=>{
     try{await navigator.clipboard.writeText(payload);say('Đã sao chép. Dán nguyên bài vào tin nhắn riêng cho giáo viên.')}
     catch{say('Không thể sao chép tự động. Hãy tải tệp hoặc chọn nội dung để sao chép.')}
   }
   const share=$('[data-act="sharework"]')
   if(share)share.onclick=async()=>{
     try{await navigator.share({text:payload});say('Đã đóng cửa sổ chia sẻ. Kiểm tra lại trong ứng dụng nhắn tin.')}
     catch{say('Chưa chia sẻ. Bạn có thể tải tệp hoặc sao chép bài.')}
   }
 }
 return {
   footer:()=>'<span class="good">✓ Kiểm tra trên thiết bị</span>',
   controls:()=>btn('reviewai','✦ Chấm bằng AI')+btn('submitwork','Gửi bài cho thầy','mini'),
   action:(a,id)=>{if(a==='submitwork')instructions(id);if(a==='reviewai')ask(id);if(a==='resetYes')pin=''},
   help:'Bấm Chấm bằng AI để nhập mã lớp, hoặc Gửi bài cho thầy để tải tệp, sao chép bài hoặc chia sẻ qua kênh riêng của lớp. Không nhập mật khẩu hoặc dữ liệu cá nhân vào bài làm.',
   evaluate,stop,
   failure:'Chưa chạy được kiểm thử. Kiểm tra mạng, tải lại trang và dùng trình duyệt mới.'
 }
}
