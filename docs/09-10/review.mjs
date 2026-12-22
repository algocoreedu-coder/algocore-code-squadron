// Only the hosted grader can call OpenAI. Share the anonymous browser ID with pseudocode.
const endpoint='https://algocore-squadron-grader.algocore-edu.chatgpt.site/v1/labs'
const policy={credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer'}
const deviceName='squadron-device-v1'
let code='',pending=false,device=''
export function forgetClass(){code=''}
function browserId(){
 if(device)return device
 try{device=localStorage.getItem(deviceName)||''}catch{}
 if(!/^[a-f0-9]{32}$/.test(device)){
   device=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
   try{localStorage.setItem(deviceName,device)}catch{}
 }
 return device
}
function snapshot(kind,value){
 if(kind==='draw'){
   if(!value.gates.length)throw Error('Place at least one gate before asking for feedback.')
   return {output:value.output,gates:value.gates.map(({id,op,src})=>({id,op,src:[...src]}))}
 }
 if(kind==='table'){
   if(!value.every(v=>v===0||v===1))throw Error('Complete all output bits first.')
   return [...value]
 }
 if(!value.trim())throw Error('Enter your answer first.')
 if(/sk-[a-zA-Z0-9_-]{12,}|[\w.+-]+@[\w.-]+\.\w+/.test(value))throw Error('Remove personal information or keys from the answer first.')
 if(value.length>(kind==='sql'?600:300))throw Error('Shorten your answer before sending.')
 return value
}
const labels={assessment:'Assessment',strength:'What works',issue:'What to check',next_step:'Next step'}
function show(result,box){
 if(!result.verification||!Object.keys(labels).every(k=>typeof result.answer?.[k]==='string'))throw Error('Incomplete review.')
 box.innerHTML='<div class="between wrap"><h3>AI feedback</h3><button class="mini" type="button">Dismiss</button></div><p class="review-result"></p><dl></dl><small>Practice feedback only. Check your reasoning with your teacher.</small>'
 const stamp=box.querySelector('.review-result')
 stamp.classList.add(result.verification.ok?'good':'warn')
 stamp.textContent='Server check · '+result.verification.message
 for(const [k,label] of Object.entries(labels)){
   const term=document.createElement('dt'),value=document.createElement('dd')
   term.textContent=label
   value.textContent=result.answer[k]
   box.querySelector('dl').append(term,value)
 }
 box.querySelector('button').onclick=()=>box.replaceChildren()
}
export function reviewLab({mission,part,kind,get,dialog,close}){
 const open=document.querySelector('#askAI'),box=document.querySelector('#aiResult')
 const task={sql:'SQL query',draw:'circuit',table:'truth table',write:'expression'}[kind]
 let version=0
 const message=s=>{box.textContent=s}
 open.onclick=async()=>{
   if(pending){message('A review is in progress. Wait for it to finish.');return}
   let submission
   try{submission=snapshot(kind,get())}catch(e){message(e.message);return}
   const submitted=version
   dialog('AI feedback',`<form id="reviewForm">
    <p class="kicker">Mission ${String(mission).padStart(2,'0')} · ${task}</p>
    <p>Your ${task}${kind==='draw'?' (gate types and connections only)':''} and the task will be sent to the class grader and OpenAI. Leave out names, passwords and personal details.</p>
    <p class="tip">This uses one class review. The limit is three reviews per browser per day across both games. Wait 12 seconds between requests. Check answer stays free.</p>
    <p id="reviewStatus" role="status">Checking the class grader…</p>
    <fieldset hidden><label for="classPin">Class code from your teacher</label>
    <input id="classPin" required autocomplete="off" class="pin" autocapitalize="characters" maxlength="18" spellcheck="false" placeholder="XXXX-XXXX-XXXX">
    <p class="minor">Enter the 12-character class code only. Never enter an API key.</p></fieldset>
    <div class="actions"><button type="submit" class="primary" disabled>Send for review</button><button type="button" data-act="dismiss">Cancel</button></div>
   </form>`)
   const form=document.querySelector('#reviewForm'),pin=form.querySelector('input'),status=form.querySelector('#reviewStatus')
   const send=form.querySelector('[type=submit]')
   form.onsubmit=e=>e.preventDefault()
   try{
     const r=await fetch(endpoint+'/status',{...policy,signal:AbortSignal.timeout(8000)})
     if(!r.ok)throw Error()
     const info=await r.json()
     if(!form.isConnected||!form.closest('dialog[open]'))return
     if(!info.connected){
       status.textContent='OpenAI is not connected to the class grader yet. Ask your teacher or use Check answer.'
       send.hidden=true;return
     }
   }catch{
     status.textContent='The class grader is unavailable. Open the published game on GitHub Pages or use Check answer.'
     send.hidden=true;return
   }
   status.textContent=''
   form.querySelector('fieldset').hidden=false
   pin.value=code
   pin.focus()
   send.disabled=false
   form.onsubmit=async e=>{
     e.preventDefault()
     if(pending||send.disabled||submitted!==version)return
     const value=pin.value.toUpperCase().replace(/[-\s]/g,'')
     if(!/^[A-Z2-9]{12}$/.test(value)){
       status.textContent='Use 12 characters, A–Z and 2–9. Dashes are optional.'
       pin.focus();return
     }
     code=value
     pending=true;send.disabled=true;pin.value='';close()
     open.disabled=true
     message('Checking your '+task+' with OpenAI. Stay on this task to see your feedback.')
     const current=()=>box.isConnected&&version===submitted
     try{
       const r=await fetch(endpoint+'/review',{...policy,method:'POST',signal:AbortSignal.timeout(50000),
         headers:{'Content-Type':'application/json'},
         body:JSON.stringify({mission,part,submission,pin:value,device:browserId(),consent:true})})
       if(r.status===403)forgetClass()
       const result=await r.json()
       if(!current())return
       if(!r.ok)message(result.error||'Feedback is unavailable. Use Check answer.')
       else show(result,box)
       box.scrollIntoView({block:'nearest'})
     }catch{
       if(current())message('No complete review received. Check your connection. Nothing is resubmitted automatically.')
     }finally{pending=false;open.disabled=false}
   }
 }
 return ()=>{version++;box.replaceChildren()}
}
