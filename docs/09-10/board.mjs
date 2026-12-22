import {ops,empty,addGate,removeGate,simulate,connect,circuit,parse} from './logic.mjs'

const port=(id,p)=>id+'-'+p
const labels=n=>'ABC'.slice(0,n).split('')
const num=v=>v??'–'
const marker=(x,y,r,cls)=>`<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`
function shape(op){
 const or=['OR','NOR','XOR'].includes(op),neg=['NOT','NOR','NAND'].includes(op)
 const hull=op==='NOT'?'M-30 -28 L24 0 L-30 28 Z':or?'M-31 -28 Q-10 0 -31 28 Q10 29 30 0 Q10 -29 -31 -28 Z':'M-31 -28 H2 A28 28 0 0 1 2 28 H-31 Z'
 const stems=op==='NOT'?'M-54 0 H-30':or?'M-54 -17 H-23 M-54 17 H-23':'M-54 -17 H-31 M-54 17 H-31'
 return `<path class="lead" d="${stems} M30 0 H54"/>${op==='XOR'?'<path class="lead" d="M-40 -28 Q-19 0 -40 28"/>':''}<path d="${hull}" class="gate-body"/>${neg?marker(op==='NOT'?30:36,0,6,'gate-body'):''}`
}
export const symbol=op=>`<svg class="symbol" aria-label="Logic gate to identify" role="img" viewBox="-58 -36 116 72">${shape(op)}</svg>`
const outlet=(id,x,y)=>({id,key:port(id,'out'),x,y})
const inlet=(id,p,x,y,src)=>({id,key:port(id,p),p,x,y,src})
function diagram(g,n,signals,active,selected,editable){
 const outputs=labels(n).map((id,i)=>outlet(id,50,(i+1)*300/(n+1)))
 const inputs=[inlet('X',0,570,150,g.output)]
 const gates=g.gates.map(a=>{
   outputs.push(outlet(a.id,a.x+54,a.y))
   a.src.forEach((src,i)=>inputs.push(inlet(a.id,i,a.x-54,a.y+(a.src.length===1?0:i?17:-17),src)))
   const value=signals?.[a.id]
   return `<g transform="translate(${a.x} ${a.y})" ${editable?'data-move="'+a.id+'"':''} class="${selected===a.id?'selected':''}">${shape(a.op)}
    ${editable?`<text x="0" y="-36" class="gate-name">${a.id} · ${a.op}</text><text x="-4" y="5">${num(value)}</text>`:''}</g>`
 }).join('')
 const wires=inputs.map(pin=>{
   const u=outputs.find(a=>a.id===pin.src)
   if(!u)return ''
   const mid=Math.round((u.x+pin.x)/2)+(pin.p===0?-5:5),jog=Math.min(290,Math.max(10,Math.max(u.y,pin.y)+42))
   const route=pin.x>u.x?`H${mid} V${pin.y} H${pin.x}`:`h14 V${jog} H${pin.x-14} V${pin.y} h14`
   const branch=inputs.some(other=>other!==pin&&other.src===pin.src)&&pin.y!==u.y
   return `<path d="M${u.x} ${u.y} ${route}" class="wire ${signals?.[u.id]===1?'high':''}"/>${branch&&!editable&&mid===Math.min(...inputs.filter(v=>v.src===pin.src).map(v=>Math.round((u.x+v.x)/2)+(v.p===0?-5:5)))?marker(mid,u.y,4,'junction'):''}`
 }).join('')
 const drawPin=p=>{
   const out=p.p===undefined
   const state=out?active===p.id?'chosen':'source':p.src?'linked':'open'
   return editable?`<g data-port="${p.key}" data-node="${p.id}" data-pin="${out?'out':p.p}">
   <title>${p.id} ${out?'output':'input '+(p.p+1)}</title>${marker(p.x,p.y,16,'hit')}${marker(p.x,p.y,7,state)}</g>`:''
 }
 const sources=outputs.slice(0,n).map(p=>`<path class="lead" d="M24 ${p.y} H50"/><text x="14" y="${p.y+5}">${p.id}</text>${editable?`<text x="32" y="${p.y-9}">${signals[p.id]}</text>`:''}`).join('')
 return `<svg class="diagram" viewBox="0 0 620 300" role="img" aria-label="Logic circuit from ${labels(n).join(', ')} to X">
   ${wires}${sources}${gates}<path class="lead" d="M570 150 H596"/><text x="607" y="155">X</text>
   ${editable?`<text x="588" y="138">${num(signals.X)}</text>`:''}${[...inputs,...outputs].map(drawPin).join('')}</svg>`
}
export const preview=(expr,n)=>diagram(circuit(parse(expr,n),n),n,null,null,null,false)

export function editor(root,n,initial,onChange){
 let graph=initial||empty(),active=null,selected=null,drag=null
 const history=[],row=Array(n).fill(0)
 root.innerHTML=`<div class="palette" aria-label="Add a gate">${ops.map(op=>`<button data-add="${op}" aria-label="Add ${op} gate">${symbol(op)}${op}</button>`).join('')}</div>
 <p class="tip instructions">Add gates above. Drag a gate to move it. Tap a green source pin, then an input pin on the left of a gate or at X. You can also use the wiring list below.</p>
 <div id="surface"></div>
 <div class="between wrap board-tools"><div id="bits" class="row"></div><div class="row"><button id="zoom" aria-pressed="false">Zoom in</button><button id="undo">Undo</button><button id="remove">Remove</button><button id="clear">Clear</button></div></div>
 <p id="board-note" role="status"></p>
 <details class="wiring"><summary>Wiring list &amp; keyboard controls</summary><div id="connections"></div></details>`
 const el=id=>root.querySelector('#'+id)
 const surface=el('surface')
 const note=s=>{el('board-note').textContent=s}
 function render(message=''){
   const values=simulate(graph,row)
   surface.innerHTML=diagram(graph,n,values,active,selected,true)
   el('bits').innerHTML=labels(n).map((id,i)=>`<button data-bit="${i}" aria-label="Toggle input ${id}" aria-pressed="${!!row[i]}">${id} = ${row[i]}</button>`).join('')+`<b>X = ${num(values.X)}</b>`
   el('undo').disabled=!history.length
   el('remove').disabled=!selected
   el('remove').textContent=selected?'Remove '+selected:'Remove'
   el('clear').disabled=!graph.gates.length&&!graph.output
   const sources=[...labels(n),...graph.gates.map(a=>a.id)]
   function list(id,p,src){
     return `<label>${id==='X'?'Output X':'Input '+(p+1)} <select data-sink="${id}" data-index="${p}"><option value="">Open</option>${sources.filter(k=>k!==id).map(k=>`<option ${k===src?'selected':''}>${k}</option>`).join('')}</select></label>`
   }
   el('connections').innerHTML=graph.gates.map(a=>`<div class="row wrap"><strong>${a.id} · ${a.op}</strong>${a.src.map((src,p)=>list(a.id,p,src)).join('')}<button data-delete="${a.id}">Remove</button></div>`).join('')+list('X',0,graph.output)
   note(message||(active?'From '+active+' · Choose a destination pin.':'Toggle A, B or C to test signals. A dash means a signal is missing.'.replace('A, B or C',labels(n).join(' / '))))
 }
 function commit(prev){
   history.push(prev)
   if(history.length>40)history.shift()
   active=null
   if(!graph.gates.some(a=>a.id===selected))selected=null
   onChange(graph)
   render()
 }
 function edit(fn){
   const prev=structuredClone(graph)
   try{fn();commit(prev)}catch(e){graph=prev;active=null;render(e.message)}
 }
 function focusAgain(selector){root.querySelector(selector)?.focus({preventScroll:true})}
 root.addEventListener('click',e=>{
   const b=e.target.closest('button')
   if(!b)return
   const d=b.dataset
   if(b.id==='zoom'){
     const zoom=surface.classList.toggle('zoomed')
     b.textContent=zoom?'Fit board':'Zoom in'
     b.setAttribute('aria-pressed',zoom)
   }
   if(d.add)edit(()=>{
     const spots=[[190,82],[190,225],[407,150],[407,64],[407,240],[300,148]]
     const pos=spots.find(([x,y])=>graph.gates.every(a=>Math.abs(a.x-x)>100||Math.abs(a.y-y)>70))||[280+graph.gates.length*8,125]
     selected=addGate(graph,d.add,...pos).id
   })
   if(d.bit!=null){
     row[d.bit]^=1;render()
     focusAgain('[data-bit="'+d.bit+'"]')
   }
   if(d.delete||b.id==='remove')edit(()=>removeGate(graph,d.delete||selected))
   if(b.id==='clear')edit(()=>{graph=empty()})
   if(b.id==='undo'&&history.length){
     graph=history.pop();selected=active=null;onChange(graph);render()
   }
 })
 root.addEventListener('change',e=>{
   const {sink,index}=e.target.dataset
   if(!sink)return
   edit(()=>connect(graph,e.target.value||null,sink,Number(index)))
   focusAgain('select[data-sink="'+sink+'"][data-index="'+index+'"]')
 })
 const point=e=>{
   const svg=surface.querySelector('svg')
   return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
 }
 surface.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return
   const pin=e.target.closest('[data-port]')?.dataset
   const id=e.target.closest('[data-move]')?.dataset.move
   if(!pin&&!id){active=selected=null;render();return}
   e.preventDefault()
   if(pin){
     if(pin.pin==='out'){
       active=active===pin.node?null:pin.node
       render()
       if(active){drag={source:active};surface.setPointerCapture(e.pointerId)}
     }else if(active)edit(()=>connect(graph,active,pin.node,Number(pin.pin)))
     else edit(()=>connect(graph,null,pin.node,Number(pin.pin)))
   }else{
     const a=graph.gates.find(a=>a.id===id)
     const p=point(e)
     selected=id;active=null
     drag={id,dx:p.x-a.x,dy:p.y-a.y,prev:structuredClone(graph)}
     surface.setPointerCapture(e.pointerId)
     render()
   }
 })
 surface.addEventListener('pointermove',e=>{
   if(!drag||!e.isPrimary)return
   const p=point(e)
   if(drag.source){
     const pin=surface.querySelector('[data-port="'+drag.source+'-out"] circle')
     const svg=surface.querySelector('svg')
     let wire=svg.querySelector('.guide')
     if(!wire){
       wire=document.createElementNS('http://www.w3.org/2000/svg','path')
       wire.setAttribute('class','wire high guide');svg.append(wire)
     }
     wire.setAttribute('d','M'+pin.getAttribute('cx')+' '+pin.getAttribute('cy')+' L'+p.x+' '+p.y)
     return
   }
   const gate=graph.gates.find(g=>g.id===drag.id)
   gate.x=Math.max(116,Math.min(504,Math.round((p.x-drag.dx)/5)*5))
   gate.y=Math.max(50,Math.min(263,Math.round((p.y-drag.dy)/5)*5))
   surface.innerHTML=diagram(graph,n,simulate(graph,row),active,selected,true)
 })
 surface.addEventListener('pointerup',e=>{
   if(!drag||!e.isPrimary)return
   const d=drag;drag=null
   if(surface.hasPointerCapture(e.pointerId))surface.releasePointerCapture(e.pointerId)
   if(d.source){
     const pin=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-port]')?.dataset
     if(pin&&pin.pin!=='out')edit(()=>connect(graph,d.source,pin.node,Number(pin.pin)))
     else render()
   }else if(JSON.stringify(d.prev)!==JSON.stringify(graph))commit(d.prev)
 })
 surface.addEventListener('pointercancel',()=>{if(drag?.prev)graph=drag.prev;drag=null;active=null;render()})
 render()
 return ()=>graph
}
