// Read-only teaching subset. Each query runs over an in-memory table.
export const fields=['ID','Base','Trips','Hours','Ready','Wing']
export const rows=[
 ['P07','East',4,6.5,true,'B'],
 ['P12','West',2,5,false,'A'],
 ['P03','East',6,8,true,'A'],
 ['P10','North',3,4,false,'C'],
 ['P21','West',5,7.5,true,'B'],
 ['P09','East',3,4.5,false,'C']
]
const probes=[
 ['P31','West',0,0,true,'A'],['P32','East',3,1.5,true,'A'],['P33','West',4,1.25,false,'C'],
 ['P34','South',8,10.5,true,'B'],['P35','North',1,0.5,true,'C'],['P36','East',5,3.5,false,'B']
]
const fail=msg=>{throw new Error(msg)}
export function query(sql,data=rows){
 if(sql.length>600)fail('Use one short SELECT statement.')
 const words=sql.match(/'(?:''|[^'])*'|"(?:""|[^"])*"|<>|<=|>=|!=|[a-zA-Z_]\w*|-?\d+(?:\.\d+)?|[^\s]/g)||[]
 let p=0
 const peek=()=>words[p]?.toUpperCase()
 const take=s=>peek()===s?(p++,true):false
 const need=s=>{if(!take(s))fail('Expected '+s+' near '+(words[p]||'the end of the query')+'.')}
 const field=()=>{
   const f=fields.find(k=>k.toUpperCase()===peek())
   if(!f)fail('Choose a field from Fleet. Check '+(words[p]||'the missing name')+'.')
   p++
   return f
 }
 need('SELECT')
 const cols=[]
 let fn=null
 if(peek()==='COUNT'||peek()==='SUM'){
   fn=peek();p++;need('(')
   cols.push(fn==='COUNT'&&take('*')?'*':field())
   if(fn==='SUM'&&!['Trips','Hours'].includes(cols[0]))fail('SUM needs a numeric field.')
   need(')')
 }else if(take('*'))cols.push(...fields)
 else {do{cols.push(field())}while(take(','))}
 need('FROM');need('FLEET')
 function condition(){
   if(take('(')){const f=or();need(')');return f}
   const k=field(),op=words[p++]
   if(!['<','>','=','<=','>=','<>','!='].includes(op))fail('Use a comparison operator after '+k+'.')
   let val=words[p++]
   if(!val)fail('Supply a value after '+op+'.')
   if(/^['"]/.test(val)&&val.length>1)val=val.slice(1,-1).replaceAll("''","'").replaceAll('""','"')
   else if(/^(true|false)$/i.test(val))val=val.toUpperCase()==='TRUE'
   else if(/^-?\d+(\.\d+)?$/.test(val))val=Number(val)
   else fail('Enclose text values in quotes. Use TRUE or FALSE for Ready.')
   const j=fields.indexOf(k)
   if(typeof val!==typeof rows[0][j])fail('The value must have the same data type as '+k+'.')
   return r=>{
     const x=r[j]
     switch(op){
       case '=':return x===val
       case '<':return x<val
       case '>':return x>val
       case '<=':return x<=val
       case '>=':return x>=val
       default:return x!==val
     }
   }
 }
 function and(){
   const tests=[condition()]
   while(take('AND'))tests.push(condition())
   return r=>tests.every(t=>t(r))
 }
 function or(){
   const alternatives=[and()]
   while(take('OR'))alternatives.push(and())
   return r=>alternatives.some(t=>t(r))
 }
 const predicate=take('WHERE')?or():()=>true
 const chosen=data.filter(predicate)
 let order=null,dir=1
 if(take('ORDER')){
   need('BY');order=field()
   if(fn)fail('An aggregate returns one value. Remove the row ordering.')
   if(take('DESC')||take('DESCENDING'))dir=-1
   else if(!take('ASC'))take('ASCENDING')
   const j=fields.indexOf(order)
   chosen.sort((a,b)=>dir*(a[j]>b[j]?1:a[j]<b[j]?-1:0))
 }
 take(';')
 if(p<words.length)fail('Unexpected '+words[p]+'. Check the clause order and submit one SELECT only.')
 const output=fn?[[fn==='COUNT'?chosen.length:chosen.length?chosen.reduce((a,r)=>a+r[fields.indexOf(cols[0])],0):null]]:
   chosen.map(r=>cols.map(k=>r[fields.indexOf(k)]))
 return {cols:fn?[fn+'('+cols[0]+')']:cols,output,fn,order,dir}
}
export const assignments=[
 ['Return ID and Base, in that order, for every aircraft. Keep the original row order.','SELECT ID, Base FROM Fleet'],
 ["Show ID and Wing for aircraft based at East. Keep the original row order.","SELECT ID, Wing FROM Fleet WHERE Base = 'East'"],
 ['Show ID and Trips for aircraft with at least 3 trips. Sort by Trips, highest first.','SELECT ID, Trips FROM Fleet WHERE Trips >= 3 ORDER BY Trips DESC'],
 ['Show only ID for aircraft that are ready and based at either East or West. Sort by ID in ascending order.',"SELECT ID FROM Fleet WHERE Ready = TRUE AND (Base = 'East' OR Base = 'West') ORDER BY ID ASC"],
 ['Count aircraft with fewer than 4 trips. Every field is required.','SELECT COUNT(*) FROM Fleet WHERE Trips < 4'],
 ['Find the total flight hours of all ready aircraft with at least 4 trips.','SELECT SUM(Hours) FROM Fleet WHERE Ready = TRUE AND Trips >= 4']
]
export function checkSQL(i,sql){
 try{
   const answer=assignments[i][1]
   const actual=query(sql),ref=query(answer)
   const wrong=message=>({ok:false,message,actual})
   if(actual.fn!==ref.fn||(!ref.fn&&actual.cols.join()!==ref.cols.join()))return wrong('Check the selected fields, their order and any aggregate function.')
   if(ref.order!==actual.order||ref.dir!==actual.dir)return wrong('Check whether you need ORDER BY, which field to sort and the direction.')
   for(const sample of [rows,probes,[...probes,...rows],...probes.map(r=>[r]),...rows.map(r=>[r])]){
     if(JSON.stringify(query(sql,sample).output)!==JSON.stringify(query(answer,sample).output))
       return wrong(sample===rows?'Check the result below. Revisit the filter, boundary values or total.':'The visible output matches. On different records, the result changes incorrectly. Check your conditions.')
   }
   return {ok:true,message:'Correct. Your query also works on the additional test records.',actual}
 }catch(e){return {ok:false,message:e.message}}
}
