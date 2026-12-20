// A small bounded interpreter. Student text is never compiled as JavaScript.
function fail(msg){throw Error(msg)}
function clean(line){
  let quote=false, depth=0
  for(let i=0;i<line.length;i++){
    if(line[i]==='"')quote=!quote
    if(quote)continue
    if(line.startsWith('//',i))return line.slice(0,i).trim()
    if('(['.includes(line[i])&&++depth>30)fail("Biểu thức lồng quá sâu.")
    if(')]'.includes(line[i]))depth--
  }
  return line.trim()
}
function tokens(line){
  const found=[], re=/\s*("[^"]*"|\d+(?:\.\d+)?|[a-z_]\w*|<=|>=|<>|!=|==|<-|[←=<>()[\],:+*/&^-])/iy
  let pos=0
  while(pos<line.length){
    re.lastIndex=pos
    const m=re.exec(line)
    if(!m)fail('Không đọc được ký tự gần '+line.slice(pos,pos+16))
    let t=m[1]
    found.push(t.startsWith('"')?t:t.toUpperCase())
    pos=re.lastIndex
    if(found.length>160)fail('Dòng quá dài.')
  }
  return found
}
const prec=new Map(Object.entries({OR:1,AND:2,'=':3,'==':3,'<>':3,'!=':3,'<':3,'>':3,'<=':3,'>=':3,'+':4,'-':4,'&':4,'*':5,'/':5,DIV:5,MOD:5,'^':6}))
const ident=t=>typeof t==='string'&&/^[A-Z_]\w*$/.test(t)
function parseLine(s){
  const ts=tokens(s)
  let pos=0
  const peek=()=>ts[pos],take=()=>ts[pos++],eat=t=>peek()===t&&!!take()
  function need(t){if(!eat(t))fail('Thiếu '+t+'.')}
  function id(){let v=take();if(!ident(v))fail('Cần tên biến.');return v}
  function args(end){
    let a=[expr()]
    while(eat(','))a.push(expr())
    if(end)need(end)
    return a
  }
  function variable(key){return {k:'var',key,indices:eat('[')?args(']'):[]}}
  function expr(min=1){
    const t=take()
    let x
    if(t==='('){x=expr();need(')')}
    else if(t==='-'||t==='+'||t==='NOT')x={k:'unary',t,a:expr(t==='NOT'?3:7)}
    else if(t?.startsWith('"'))x={k:'val',v:t.slice(1,-1)}
    else if(t==='TRUE'||t==='FALSE')x={k:'val',v:t==='TRUE'}
    else if(t&&/^\d/.test(t))x={k:'val',v:Number(t)}
    else if(ident(t))x=eat('(')?{k:'call',t,args:args(')')}:variable(t)
    else fail('Cần giá trị hoặc biểu thức.')
    while((prec.get(peek())||0)>=min){
      const op=take()
      x={k:'bin',op,a:x,b:expr(prec.get(op)+1)}
    }
    return x
  }
  let op=take(),o={op}
  if(op==='DECLARE'){
    o.names=[id()]
    while(eat(','))o.names.push(id())
    need(':')
    if(eat('ARRAY')){
      need('[');o.dim=[]
      do{
        let start=expr();need(':');let end=expr()
        o.dim.push([start,end])
      }while(eat(','))
      need(']');need('OF')
    }
    if(!['INTEGER','BOOLEAN','REAL','STRING','CHAR'].includes(take()))fail('Kiểu dữ liệu chưa được hỗ trợ.')
  }else if(op==='FOR'){
    o.name=id()
    if(!eat('<-')&&!eat('←'))need('←')
    o.lo=expr();need('TO');o.hi=expr()
    if(eat('STEP'))o.step=expr()
  }else if(op==='NEXT'){if(peek())o.name=id()}
  else if(op==='IF'||op==='WHILE'||op==='UNTIL'){
    o.x=expr()
    if(op==='IF')eat('THEN')
    if(op==='WHILE')eat('DO')
  }else if(op==='OUTPUT')o.list=args()
  else if(op==='INPUT')o.ref=variable(id())
  else if(op==='CONSTANT'){o.name=id();need('=');o.x=expr()}
  else if(!['ELSE','ENDIF','REPEAT','ENDWHILE'].includes(op)){
    if(!ident(op))fail('Cần tên biến hoặc một lệnh.')
    o.op='SET';o.ref=variable(op)
    if(!eat('←')&&!eat('<-'))fail('Phép gán dùng ← hoặc <-. Kiểm tra tên lệnh.')
    o.x=expr()
  }
  if(peek())fail('Phần chưa đọc được: '+peek()+'. Viết mỗi lệnh một dòng.')
  return o
}
export function parse(source){
  if(!source.trim()||source.length>10000)fail('Hãy nhập từ 1 đến 10 000 ký tự.')
  let stack=[],root=[],body=root,lines=source.replace(/[“”]/g,'"').replace(/≥/g,'>=').replace(/≤/g,'<=').split(/\r?\n/)
  if(lines.length>350)fail('Tối đa 350 dòng.')
  for(let i=0;i<lines.length;i++){
    try{
      const s=clean(lines[i])
      if(!s) continue
      if(/^THEN$/i.test(s)&&stack.at(-1)?.node.op==='IF')continue
      const o=parseLine(s);o.line=i+1
      if(['IF','FOR','WHILE','REPEAT'].includes(o.op)){
        if(stack.length>=20)fail('Quá 20 cấp lồng nhau.')
        body.push(o);stack.push({node:o,parent:body});body=o.body=[]
      }else if(o.op==='ELSE'){
        let n=stack.at(-1)?.node
        if(n?.op!=='IF'||n.other)fail('ELSE thiếu IF tương ứng.')
        body=n.other=[]
      }else if(['NEXT','ENDIF','ENDWHILE','UNTIL'].includes(o.op)){
        const f=stack.pop()
        if(!f||f.node.op!==({NEXT:'FOR',ENDIF:'IF',ENDWHILE:'WHILE',UNTIL:'REPEAT'})[o.op])fail('Kiểm tra cặp lệnh mở và đóng khối.')
        if(o.name&&o.name!==f.node.name)fail('NEXT phải khớp với '+f.node.name)
        if(o.op==='UNTIL')f.node.x=o.x
        body=f.parent
      }else body.push(o)
    }catch(e){throw Error('Dòng '+(i+1)+' · '+e.message)}
  }
  if(stack.length)fail('Dòng '+stack.at(-1).node.line+' · Chưa đóng khối '+stack.at(-1).node.op+'.')
  return root
}
export function execute(program,data,inputs=[]){
  const variables=new Map(),arrays=new Map(),reads=new Map(),visited=new Map(),constants=new Set(),output=[]
  for(const [k,v] of Object.entries(data)){
    if(Array.isArray(v)) arrays.set(k.toUpperCase(),{rows:v,dim:Array.isArray(v[0])?[v.length,v[0].length]:[v.length],given:true})
    else variables.set(k.toUpperCase(),v)
  }
  let line=0,loops=0,ticks=0,cells=0,bytes=0,inPos=0,afterInput=false
  const tick=()=>{if(++ticks>65000)fail('Quá giới hạn bước. Kiểm tra điều kiện dừng và biến chỉ số.')}
  const num=x=>{if(typeof x!=='number'||!Number.isFinite(x))fail('Cần giá trị số hữu hạn.');return x}
  const bool=x=>{if(typeof x!=='boolean')fail('Cần điều kiện TRUE hoặc FALSE.');return x}
  function check(x){
    if(typeof x==='string'&&x.length>512)fail('Chuỗi quá dài.')
    if(typeof x==='number')num(x)
    if(x===undefined)fail('Chưa gán giá trị cho phần tử.')
    return x
  }
  function ref(v,store=false,value){
    const k=v.key
    if(!v.indices.length){
      if(arrays.has(k))fail(k+' cần chỉ số trong [ ].')
      if(store){if(constants.has(k))fail(k+' là hằng số.');variables.set(k,check(value));return}
      if(!variables.has(k))fail(k+' chưa được gán giá trị.')
      return variables.get(k)
    }
    const a=arrays.get(k)
    if(!a||a.dim.length!==v.indices.length)fail('Kiểm tra tên và số chiều của mảng '+k+'.')
    const index=v.indices.map((q,i)=>{
      const n=ev(q)
      if(!Number.isInteger(n)||n<1||n>a.dim[i])fail(k+' có chỉ số '+n+' ngoài khoảng 1..'+a.dim[i]+'.')
      return n-1
    })
    if(a.given&&store)fail('Giữ nguyên dữ liệu đề bài trong '+k+'.')
    const row=index.length===2?a.rows[index[0]]:a.rows,last=index.at(-1)
    if(store){row[last]=check(value);return}
    if(afterInput){reads.set(k,(reads.get(k)||0)+1);if(!visited.has(k))visited.set(k,[]);let seen=visited.get(k);if(seen.at(-1)!==index[0]+1)seen.push(index[0]+1)}
    return check(row[last])
  }
  function ev(q){
    tick()
    if(q.k==='val')return q.v
    if(q.k==='var')return ref(q)
    if(q.k==='unary')return q.t==='NOT'?!bool(ev(q.a)):(q.t==='-'?-1:1)*num(ev(q.a))
    if(q.k==='call'){
      const a=q.args.map(ev),x=a[0],y=a[1]
      if(q.t==='ROUND'&&a.length===2&&Number.isInteger(y)&&y>=0&&y<=10)return Math.round(num(x)*10**y)/10**y
      if(q.t==='INT'&&a.length===1)return Math.trunc(num(x))
      if(q.t==='ABS'&&a.length===1)return Math.abs(num(x))
      if(q.t==='DIV'&&a.length===2)return num(Math.trunc(num(x)/num(y)))
      if(q.t==='MOD'&&a.length===2)return num(num(x)%num(y))
      fail('Hàm hoặc tham số chưa được hỗ trợ: '+q.t+'.')
    }
    const a=ev(q.a)
    if(q.op==='AND')return bool(a)&&bool(ev(q.b))
    if(q.op==='OR')return bool(a)||bool(ev(q.b))
    const b=ev(q.b)
    if(q.op==='&')return check(String(a)+String(b))
    if(['=','=='].includes(q.op))return a===b
    if(['!=','<>'].includes(q.op))return a!==b
    num(a);num(b)
    switch(q.op){
      case '<':return a<b
      case '<=':return a<=b
      case '>':return a>b
      case '>=':return a>=b
      case '+':return num(a+b)
      case '-':return num(a-b)
      case '*':return num(a*b)
      case '/':return num(a/b)
      case '^':return num(a**b)
      case 'DIV':return num(Math.trunc(a/b))
      case 'MOD':return num(a%b)
    }
    fail('Toán tử chưa hỗ trợ.')
  }
  function block(stmts){
    for(const o of stmts){
      line=o.line;tick()
      if(o.op==='SET')ref(o.ref,true,ev(o.x))
      if(o.op==='CONSTANT'){variables.set(o.name,ev(o.x));constants.add(o.name)}
      if(o.op==='DECLARE'&&o.dim){
        for(const name of o.names){
          const d=o.dim.map(([l,h])=>{
            let n=ev(h)
            if(ev(l)!==1||!Number.isInteger(n)||n<1||n>1000)fail('Khai báo chỉ số từ 1 đến tối đa 1000.')
            return n
          })
          if(d.length>2||(cells+=d[0]*(d[1]||1))>8000)fail('Giới hạn 8 000 ô cho mảng bổ sung.')
          if(!arrays.has(name))arrays.set(name,{dim:d,rows:d.length===1?Array(d[0]):Array.from({length:d[0]},()=>Array(d[1]))})
        }
      }
      if(o.op==='OUTPUT'){
        const row=o.list.map(ev)
        bytes+=row.map(String).join(' ').length
        if(bytes>10000||output.length>500)fail('Quá nhiều OUTPUT. Kiểm tra vị trí của lệnh xuất.')
        output.push(row)
      }
      if(o.op==='INPUT'){
        if(inPos>=inputs.length)fail('Đề không cấp thêm dữ liệu INPUT. Các mảng đã có sẵn.')
        afterInput=true;ref(o.ref,true,inputs[inPos++])
      }
      if(o.op==='IF')block(bool(ev(o.x))?o.body:(o.other||[]))
      if(o.op==='FOR'){
        const lo=num(ev(o.lo)),hi=num(ev(o.hi)),step=o.step?num(ev(o.step)):1
        if(!step)fail('STEP phải khác 0.')
        for(let i=lo;step>0?i<=hi:i>=hi;i+=step){
          line=o.line;tick();loops++;variables.set(o.name,i);block(o.body)
        }
      }
      if(o.op==='WHILE'||o.op==='REPEAT'){
        do{
          line=o.line;tick()
          if(o.op==='WHILE'&&!bool(ev(o.x)))break
          loops++;block(o.body);line=o.line
          if(o.op==='REPEAT'&&bool(ev(o.x)))break
        }while(true)
      }
    }
  }
  try{block(program)}catch(e){throw Error('Dòng '+line+' · '+e.message)}
  return {output,loops,reads,inPos,visited,found:variables.get('FOUND')}
}
