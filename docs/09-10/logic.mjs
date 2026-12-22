// Circuits use node IDs for references and one driver per input pin.
export const ops=['AND','OR','NOT','NAND','NOR','XOR']
export const pins=op=>op==='NOT'?1:2
const fail=message=>{throw new Error(message)}
export function apply(op,a,b){
 switch(op){
   case 'NOT':return 1-a
   case 'AND':return a&b
   case 'OR':return a|b
   case 'NAND':return 1-(a&b)
   case 'NOR':return 1-(a|b)
   case 'XOR':return a^b
   default:fail('Choose a standard gate.')
 }
}
export function parse(text,n){
 if(!text.trim())fail('Write an expression for X first.')
 if(text.length>300)fail('Keep the expression within 300 characters.')
 const tokens=text.toUpperCase().replace(/^\s*X\s*=\s*/,'').match(/[A-Z]+|[^\s]/g)||[]
 let i=0
 function term(){
   const t=tokens[i++]
   if(t==='('){
     const v=expr()
     if(tokens[i++]!==')')fail('A closing bracket is missing.')
     return v
   }
   if(t==='NOT')return {op:t,args:[term()]}
   if(t?.length===1&&'ABC'.slice(0,n).includes(t))return t
   fail('Expected an input letter, NOT or an opening bracket.')
 }
 function expr(){
   let v=term(),last
   while(i<tokens.length&&tokens[i]!==')'){
     const op=tokens[i++].replace(/^EOR$/,'XOR')
     if(!ops.includes(op)||op==='NOT')fail('Use a binary gate such as AND, OR or XOR between two terms.')
     if(last&&(last!==op||['NAND','NOR'].includes(op)))fail('Add brackets to show which gate is evaluated first.')
     v={op,args:[v,term()]}
     last=op
   }
   return v
 }
 const tree=expr()
 if(i!==tokens.length)fail('Unexpected closing bracket.')
 return tree
}
export const bits=n=>Array.from({length:2**n},(_,i)=>i.toString(2).padStart(n,'0').split('').map(Number))
export function evaluate(t,row){
 if(typeof t==='string')return row['ABC'.indexOf(t)]
 return apply(t.op,...t.args.map(a=>evaluate(a,row)))
}
export function shape(t){
 if(typeof t==='string')return t
 return t.op+'('+t.args.map(shape).sort().join(',')+')'
}
export function format(t){
 if(typeof t==='string')return t
 return t.op==='NOT'?'NOT '+format(t.args[0]):'('+t.args.map(format).join(' '+t.op+' ')+')'
}
export const empty=()=>({gates:[],output:null,seq:0})
export function addGate(g,op,x,y){
 if(!ops.includes(op))fail('Unknown gate.')
 if(g.gates.length>=12)fail('The board holds up to 12 gates. Remove an unused gate first.')
 const gate={id:'G'+(++g.seq),op,x,y,src:Array(pins(op)).fill(null)}
 g.gates.push(gate)
 return gate
}
export function connect(g,from,to,pin=0){
 if(to==='X'){g.output=from;return}
 const gate=g.gates.find(a=>a.id===to)
 if(!gate||pin<0||pin>=gate.src.length)fail('Choose a gate input or X.')
 const seen=new Set()
 function reaches(id){
   if(id===to)return true
   if(!id||seen.has(id))return false
   seen.add(id)
   return g.gates.find(a=>a.id===id)?.src.some(reaches)
 }
 if(reaches(from))fail('That wire would create a loop. Connect an earlier signal instead.')
 gate.src[pin]=from
}
export function removeGate(g,id){
 g.gates=g.gates.filter(a=>a.id!==id)
 for(const gate of g.gates)gate.src=gate.src.map(k=>k===id?null:k)
 if(g.output===id)g.output=null
}
export function readGraph(g,n){
 const seen=new Set(),path=new Set(),cache=new Map()
 function walk(id,label){
   if(!id)fail('Missing wire at '+label+'. Select a source pin, then this input.')
   if('ABC'.slice(0,n).split('').includes(id))return id
   if(path.has(id))fail('The circuit contains a feedback loop.')
   if(cache.has(id))return cache.get(id)
   const gate=g.gates.find(v=>v.id===id)
   if(!gate||!ops.includes(gate.op)||gate.src.length!==pins(gate.op))fail('Check the inputs at '+label+'.')
   path.add(id);seen.add(id)
   const node={op:gate.op,args:gate.src.map((k,i)=>walk(k,id+' input '+(i+1)))}
   path.delete(id);cache.set(id,node)
   return node
 }
 const tree=walk(g.output,'output X')
 const spare=g.gates.find(v=>!seen.has(v.id))
 if(spare)fail(spare.id+' does not feed X. Connect it or remove it.')
 return tree
}
export function simulate(g,row){
 const map=Object.fromEntries(row.map((v,i)=>['ABC'[i],v]))
 for(let i=0;i<g.gates.length;i++){
   for(const node of g.gates)if(node.src.every(k=>map[k]!=null))map[node.id]=apply(node.op,...node.src.map(k=>map[k]))
 }
 return {...map,X:map[g.output]}
}
export function circuit(tree,n=3){
 const g=empty()
 function build(t){
   if(typeof t==='string')return {id:t,depth:0,y:('ABC'.indexOf(t)+1)*300/(n+1)}
   const children=t.args.map(build),depth=Math.max(...children.map(v=>v.depth))+1
   const gate=addGate(g,t.op,depth,0)
   gate.src=children.map(v=>v.id)
   gate.y=children.reduce((a,c)=>a+c.y,0)/children.length
   return {id:gate.id,depth,y:gate.y}
 }
 const out=build(tree)
 g.output=out.id
 for(const gate of g.gates){
   const d=gate.x
   gate.x=55+d*510/(out.depth+1)
 }
 return g
}
export function grade(task,response){
 const {n,kind,expr,source}=task,ref=parse(expr,n)
 const expected=bits(n).map(row=>evaluate(ref,row))
 try{
   let actual,tree
   if(kind==='table'){
     if(expected.some((_,i)=>![0,1].includes(response[i])))fail('Complete every output cell before checking.')
     actual=response
   }else{
     tree=kind==='draw'?readGraph(response,n):parse(response,n)
     actual=bits(n).map(row=>evaluate(tree,row))
   }
   const misses=expected.flatMap((v,i)=>v===actual[i]?[]:[i])
   if(misses.length){
     const k=misses[0],input=bits(n)[k].map((v,j)=>'ABC'[j]+' = '+v).join(', ')
     return {ok:false,misses,actual,expected,message:input+' gives X = '+actual[k]+'. Expected '+expected[k]+'. '+(expected.length-misses.length)+' of '+expected.length+' rows match.'}
   }
   if(kind==='draw'&&source!=='table'&&shape(ref)!==shape(tree)){
     fail('All outputs match, but the gate structure differs. Keep each operation in the prompt, including every NOT. Do not simplify.')
   }
   return {ok:true,actual,expected,message:'Correct. All '+expected.length+' input combinations match.'+(tree?' X = '+format(tree):'')}
 }catch(e){return {ok:false,message:e.message}}
}
