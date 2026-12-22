import {reviewLab} from './review.mjs'
import {fields,rows,assignments,query,checkSQL} from './sql.mjs'
import {bits,parse,evaluate,grade} from './logic.mjs'
import {preview,editor} from './board.mjs'
import {sets} from './tasks.mjs'

const esc=t=>String(t??'NULL').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const show=x=>typeof x==='boolean'?String(x).toUpperCase():esc(x)
const table=(cols,data)=>`<div class="data"><table><thead><tr>${cols.map(c=>'<th scope="col">'+esc(c)+'</th>').join('')}</tr></thead><tbody>${data.map(r=>'<tr>'+r.map(v=>'<td>'+show(v)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
const names=['Draw 1','Draw 2','Truth table','Expression']
const pad=n=>String(n).padStart(2,'0')
export function lab(main,i,k,record,save,title,dialog,close){
 const db=i<6
 const task=db?null:sets[i-6][k]
 const byTable=task?.source==='table'
 const problem=db?assignments[i][0]:task.statement||(task.source==='expression'?'X = '+task.expr:byTable?'Use the input and output values below.':'Read the circuit from left to right.')
 const prompt=db?'Write a query':task.kind==='table'?'Complete the truth table':task.kind==='write'?'Write an expression for X':'Draw the logic circuit'
 const help=db?'Use one SELECT statement. You can run it as often as you like before checking.':task.kind==='draw'?(byTable?'Any circuit with the correct outputs for every row is accepted.':'Use the gates as given. Keep the original operations without simplification.'):'Use 0 for false and 1 for true.'
 const cols=db?[]:'ABC'.slice(0,task.n).split('')
 const patterns=db?[]:bits(task.n)
 const source=db?`<h3>Fleet</h3>${table(fields,rows)}<p class="minor">ID is the primary key. Trips is an integer, Hours is real and Ready is Boolean. ID and Base are text. Wing is one character. Every field is required.</p>`:
    byTable?table([...cols,'X'],patterns.map(row=>[...row,evaluate(parse(task.expr,task.n),row)])):
    task.source==='circuit'?`<div class="read-circuit">${preview(task.expr,task.n)}</div>`:''
 const statuses=db?['SQL']:names
 const next=k+1<statuses.length?{i,k:k+1}:i<11?{i:i+1,k:0}:null
 main.innerHTML=`<div class="between wrap"><button data-act="home" class="mini">‹ Missions</button><span class="kicker">Mission ${pad(i+1)} · ${title}</span></div>
 <div class="titleline"><h2>${db?'SQL lab':'Logic lab'}</h2><div class="actions labtabs">${statuses.map((s,j)=>`<button data-act="lab" data-id="${i}" data-part="${j}" aria-pressed="${j===k}">${s}${record.passed[j]?' ✓':''}</button>`).join('')}</div></div>
 <section class="labgrid ${db?'database':'logic'}">
 <aside class="panel brief"><span class="kicker">${db?'Chapter 9':'Chapter 10 · '+(k+1)+'/4'}</span><h2>${prompt}</h2>
 <p class="requirement">${esc(problem)}</p>${source}
 <p>${help}</p>
 ${db?`<details><summary>SQL reference</summary><p>SELECT fields FROM Fleet<br>WHERE condition<br>ORDER BY field ASC or DESC</p><p>Use single quotes for text. Combine conditions with AND, OR and brackets. COUNT(*) counts rows. SUM(field) adds numbers.</p></details>`:
 `<details><summary>Gate reference</summary><p>NOT flips one input. AND requires two ones. OR requires at least one. XOR (EOR) requires different inputs. NAND and NOR invert the results of AND and OR.</p><p>NOT takes one input. Use two inputs for each other gate.</p></details>`}
 <button class="mini" data-act="learn" data-id="${i}">Read the lesson</button>
 </aside>
 <section class="panel work"><div class="between"><h3>Your answer</h3><span id="saved" class="minor"></span></div>
 <div id="workspace"></div>
 <div class="actions checkbar">${db?'<button id="runQuery">Run query</button>':''}<button class="primary" id="check">Check answer</button><button id="askAI" type="button">AI feedback</button>${next?`<button data-act="lab" data-id="${next.i}" data-part="${next.k}">Next task →</button>`:'<button data-act="report">View results</button>'}</div>
 <div id="aiResult" role="status"></div>
 <div id="feedback" role="status"></div>
 </section></section>`
 const el=id=>main.querySelector('#'+id),space=el('workspace')
 const saved=record.drafts[k]
 const feedback=el('feedback')
 let get
 const invalidate=reviewLab({mission:i+1,part:k+1,kind:task?.kind??'sql',get:()=>get(),dialog,close})
 const update=v=>{
   invalidate()
   record.drafts[k]=v
   feedback.replaceChildren()
   el('saved').textContent=save()?'Draft saved':'Storage unavailable'
 }
 if(db||task.kind==='write'){
   space.innerHTML=`<label for="answer">${db?'SQL statement':'Logic expression'}</label>
   <textarea id="answer" autocapitalize="off" autocorrect="off" spellcheck="false" rows="${db?6:3}" maxlength="${db?600:300}" placeholder="${db?'SELECT … FROM Fleet':'X = …'}"></textarea>
   <div class="tokens">${(db?['SELECT','FROM Fleet','WHERE','AND','OR','ORDER BY','ASC','DESC','COUNT(*)','SUM(']:[...cols,'AND','OR','NOT','NAND','NOR','XOR','(',')']).map(s=>`<button class="mini" data-insert="${s}">${s}</button>`).join('')}</div>
   ${db?'':'<p class="minor">Use brackets to group different operations. Both XOR and EOR are accepted.</p>'}`
   const box=el('answer')
   get=()=>box.value
   box.value=saved||''
   box.oninput=()=>update(get())
   for(const b of space.querySelectorAll('[data-insert]'))b.onclick=()=>{
     const s=b.dataset.insert,at=box.selectionStart
     const gap=at&&!/[\s(]/.test(box.value[at-1])&&s!==')'?' ':''
     box.setRangeText(gap+s+(s.endsWith('(')?'':' '),at,box.selectionEnd,'end')
     update(get());box.focus()
   }
 }else if(task.kind==='table'){
   const answers=saved||patterns.map(()=>null)
   get=()=>answers
   space.innerHTML=`<p>Choose one output bit per row.</p><table class="truth"><thead><tr>${[...cols,'X'].map(c=>'<th>'+c+'</th>').join('')}</tr></thead>
   <tbody>${patterns.map((row,j)=>`<tr>${row.map(v=>'<td>'+v+'</td>').join('')}<td>${[0,1].map(bit=>`<button data-row="${j}" data-value="${bit}" aria-label="Inputs ${row.join(' ')}, output ${bit}" aria-pressed="${answers[j]===bit}">${bit}</button>`).join('')}</td></tr>`).join('')}</tbody></table>`
   for(const b of space.querySelectorAll('[data-row]'))b.onclick=()=>{
     answers[b.dataset.row]=Number(b.dataset.value)
     for(const btn of b.parentNode.children)btn.setAttribute('aria-pressed',btn===b)
     for(const tr of space.querySelectorAll('tr'))tr.classList.remove('missed')
     update(answers)
   }
 }else get=editor(space,task.n,saved,update)
 function display(message,result,good){
   feedback.innerHTML=`<p class="${good?'good':'warn'}">${esc(message)}</p>`+
     (result?`<h3>Query output · ${result.output.length} row(s)</h3>${table(result.cols,result.output)}`:'')
   feedback.scrollIntoView({block:'nearest'})
 }
 if(db)el('runQuery').onclick=()=>{
   try{display('Query ran. Check your answer when ready.',query(get()),true)}catch(e){display(e.message)}
 }
 el('check').onclick=()=>{
   const result=db?checkSQL(i,get()):grade(task,get())
   record.attempts[k]=(record.attempts[k]||0)+1
   if(result.ok){
     record.passed[k]=true
     main.querySelector('.labtabs [aria-pressed="true"]').textContent=statuses[k]+' ✓'
   }
   save()
   if(task?.kind==='table')space.querySelectorAll('tbody tr').forEach((r,j)=>r.classList.toggle('missed',result.misses?.includes(j)??false))
   display(result.message,result.actual?.cols?result.actual:null,result.ok)
   if(task?.kind==='draw'&&result.expected){
     feedback.insertAdjacentHTML('beforeend',table([...cols,'Your X','Target X'],patterns.map((row,j)=>[...row,result.actual[j],result.expected[j]])))
   }
 }
}
