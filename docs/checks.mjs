import {parse,execute} from './interpreter.mjs'
const sum=a=>a.reduce((p,c)=>p+c,0)
const round=(a,d=0)=>Math.round(a*10**d)/10**d
const fill=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const rep=(n,x)=>Array(n).fill(x)
export function fixtures(id){
  if(id===0)return [
    ['Tuần mẫu có ngày bán hết',[11,18,0,14,9,20,15]],
    ['Đúng ngưỡng 12',[6,15,14,19,5,12,13]],
    ['Cả tuần bằng 0',rep(7,0)],
    ['Ngày cuối làm thay đổi quyết định',[8,12,15,9,10,14,17]],
    ['Trung bình dưới ngưỡng',[20,0,13,7,21,15,6]]
  ].map(([name,Unsold])=>{const total=sum(Unsold);return {name,data:{Unsold},expected:[total,round(total/7,2),total>84?'reduce order':'keep order']}})
  if(id===1)return [
    ['Hai đầu mút 495 và 505',fill(200,i=>i%2?495:505)],
    ['Đúng 5% bị loại',[...rep(7,494),...rep(190,500),...rep(3,506)]],
    ['Vượt 5% đúng một túi',[...rep(189,501),...rep(10,507),490]],
    ['Không có túi đạt',fill(200,i=>i%3?490:509)],
    ['Cả ba nhóm',fill(200,i=>492+(i*7)%17)]
  ].map(([name,Mass])=>{let u=Mass.filter(x=>x<495).length,o=Mass.filter(x=>x>505).length
    return {name,data:{Mass},expected:[u,200-u-o,o,(u+o)/2,u+o>10?'stop machine':'continue']}})
  if(id===2)return [
    ['Toàn số âm, có cực trị trùng',[-21,-18,-23,-18,-20,-23,...rep(18,-19)]],
    ['Tất cả giá trị bằng nhau',rep(24,6)],
    ['Cực đại ở cuối',fill(24,i=>i-9)],
    ['Cực tiểu ở cuối',fill(24,i=>14-i)],
    ['Số thập phân và vị trí đầu',[0.5,-1.25,0,10.5,10.5,...rep(19,-1.25)]]
  ].map(([name,Temp])=>{const h=Math.max(...Temp),l=Math.min(...Temp);return {name,data:{Temp},expected:[h,Temp.indexOf(h)+1,l,Temp.indexOf(l)+1,h-l]}})
  if(id===3)return [
    ['Hai người dẫn đầu · mã 205',205,0],
    ['Người đầu tiên · mã 317',317,1],
    ['Đúng 20 vòng · mã 126',126,2],
    ['Mã ở cuối danh sách',null,3],
    ['Không tìm thấy · mã 999',999,4],
    ['Tất cả bằng 0 · mã 481',481,5]
  ].map(([name,q,k])=>{
    const RaceNo=[317,205,481,126,...fill(116,i=>501+(i*17)%116)]
    const Laps=k===5?rep(120,0):[22,9,22,k===2?20:0,...fill(116,i=>(i*13+k*3)%(k===0?22:28))]
    const target=q??RaceNo.at(-1),top=Math.max(...Laps),lap=Laps[RaceNo.indexOf(target)]
    const expected=[sum(Laps),round(sum(Laps)/120,1),Laps.filter(x=>x>=20).length,top,...RaceNo.filter((_,i)=>Laps[i]===top)]
    if(lap===undefined)expected.push('runner not found')
    else expected.push(lap,lap>=20?'target reached':20-lap)
    return {name,data:{RaceNo,Laps},inputs:[target],expected}
  })
  if(id===4)return [133,134,104,204,146,92,217,75].map((x,k)=>{
    const Ticket=k===7?[12,20,39,48,56,60,75,80,99]:[104,118,127,133,146,159,172,188,204]
    return {name:'Vé '+x+(k===7?' · danh sách mới':''),data:{Ticket},inputs:[x],expected:Ticket.includes(x)?[x,Ticket.indexOf(x)+1]:['invalid ticket']}
  })
  if(id===5)return [
    ['Làm tròn và cả bốn mức',[[68,70,71],[65,70,73],[54,55,55],[41,37,42],[35,40,43]]],
    ['Biên 70, 55, 40',[[70],[55],[40],[39]]],
    ['Một học sinh, bốn môn',[[0,99,80,99]]],
    ['Không cộng dồn sang học sinh sau',[[100,100],[0,0],[50,56],[48,61]]]
  ].map(([name,StudentMark])=>{
    const ClassSize=StudentMark.length,SubjectNo=StudentMark[0].length,StudentName=['An','Binh','Chi','Dung','Lan'].slice(0,ClassSize)
    const count=[0,0,0,0],expected=[]
    StudentMark.forEach((m,i)=>{const t=sum(m),a=round(t/SubjectNo),g=a>=70?0:a>=55?1:a>=40?2:3
      count[g]++;expected.push(StudentName[i].toLowerCase(),t,a,['distinction','merit','pass','fail'][g])})
    return {name,data:{StudentName,StudentMark,ClassSize,SubjectNo},expected:[...expected,...count]}
  })
  if(id===6)return [
    ['Giờ thiếu và hai số 0',[0,12,-1,9,0,15]],
    ['Không có số đo hợp lệ',rep(6,-1)],
    ['Sáu giờ đo được 0',rep(6,0)],
    ['Chỉ giờ cuối có dữ liệu',[-1,-1,-1,-1,-1,14]],
    ['Phải làm tròn lên',[1,2,2,-1,-1,-1]],
    ['Có đủ sáu giờ',[4,8,0,1,3,4]]
  ].map(([name,Energy])=>{
    const valid=Energy.filter(x=>x!==-1),total=sum(valid)
    return {name,data:{Energy},expected:[total,valid.length,valid.length?round(total/valid.length,1):'no data']}
  })
  if(id===7)return [
    ['Đúng 25% bị loại',[19,20,30,31,25,21,30,20]],
    ['Hai biên đều hợp lệ',[20,30,20,30,20,30,20,30]],
    ['Chỉ kiện cuối quá nặng',[...rep(7,23),31]],
    ['Một kiện thiếu cân',[12,...rep(7,27)]],
    ['Trên 25%',[18,19,25,28,30,31,22,26]],
    ['Không kiện nào đạt',[12,13,15,19,31,34,35,37]]
  ].map(([name,Weight])=>{
    const good=Weight.filter(x=>x>=20&&x<=30).length,bad=8-good
    return {name,data:{Weight},expected:[good,bad,bad*100/8,bad>=2?'recheck':'release']}
  })
  if(id===8)return [
    ['Trùng cả hai cực trị',[42,65,38,65,51,38]],
    ['Mọi khoảng cách bằng nhau',rep(6,47)],
    ['Xa nhất ngay đầu',[96,18,43,62,51,0]],
    ['Kỷ lục mới ở lượt cuối',[88,88,0,0,88,92]],
    ['Ba lần đạt xa nhất',[4,52,52,0,34,52]],
    ['Ngắn nhất ngay đầu',[0,4,2,2,6,5]]
  ].map(([name,Distance])=>{
    const hi=Math.max(...Distance),lo=Math.min(...Distance)
    return {name,data:{Distance},expected:[hi,Distance.lastIndexOf(hi)+1,lo,Distance.indexOf(lo)+1,hi-lo,Distance.filter(d=>d===hi).length]}
  })
  if(id===9)return [
    ['Hai bản ở hai kệ',17,[42,17,42,9,17,42],[8,4,6,1,7,3]],
    ['Có bản ở cả hai đầu',42,[42,17,42,9,17,42],[8,4,6,1,7,3]],
    ['Chỉ khớp phần tử cuối',92,[15,15,40,26,41,92],[2,2,1,5,4,11]],
    ['Không có mã cần tìm',36,[7,35,57,29,39,42],[7,9,2,8,5,2]],
    ['Cùng một mã trên sáu kệ',71,rep(6,71),[9,3,2,1,4,8]],
    ['Một bản duy nhất',68,[25,13,76,68,14,3],[4,3,6,10,8,3]]
  ].map(([name,target,Book,Shelf])=>{
    const pos=Book.indexOf(target)
    return {name,data:{Book,Shelf},inputs:[target],expected:pos<0?['no copy']:[pos+1,Shelf[pos],Book.filter(x=>x===target).length]}
  })
  if(id===10)return [31,98,20,64,50,101,9,67].map((target,k)=>{
    const Code=k===7?[108,90,67,50,44,36,28,12]:[98,87,76,64,53,42,31,20]
    const pos=Code.indexOf(target)
    return {name:'Mã '+target+(k===7?' · dãy mới':''),data:{Code},inputs:[target],expected:pos<0?['not found']:[target,pos+1]}
  })
  if(id===11)return [
    ['Bảng mẫu, một đội đúng 20',[[8,10,7],[6,5,5],[9,5,6]]],
    ['Hai vòng, bốn đội',[[7,10,9,0],[13,11,10,0]]],
    ['Bốn vòng, hai đội',[[2,0],[8,0],[9,0],[0,21]]],
    ['Một đội',[[12],[6],[2]]],
    ['Một vòng',[[0,19,20,21]]],
    ['Không có đội đạt',[[0,0,1],[0,0,1]]]
  ].map(([name,Score])=>{
    const RoundCount=Score.length,TeamCount=Score[0].length
    const totals=fill(TeamCount,j=>sum(Score.map(row=>row[j])))
    const expected=totals.flatMap((v,j)=>[j+1,v])
    return {name,data:{Score,RoundCount,TeamCount},expected:[...expected,totals.filter(v=>v>=20).length]}
  })
  throw Error('Không có chặng này.')
}
// Ignore labels, preserve data order and decision messages. Prefer exact field values.
function extract(output,expected){
  const values=[], words=[...new Set(expected.filter(x=>typeof x==='string'))]
  for(const row of output){
    for(const value of row){
      if(typeof value==='number'){values.push(value);continue}
      const s=String(value).trim().toLowerCase()
      if(words.includes(s)){values.push(s);continue}
      if(!s||s.endsWith(':')||/^(enter|input|type|please|number of|count of)\b/.test(s))continue
      const fields=s.match(/runner not found|no data|no copy|not found|recheck|release|target reached|invalid ticket|stop machine|reduce order|keep order|\b(?:continue|an|binh|chi|dung|lan|distinction|merit|pass|fail)\b|-?\d+(?:\.\d+)?/g)||[]
      for(const t of fields){
        if(Number.isFinite(Number(t)))values.push(Number(t))
        else if(!['an','binh','chi','dung','lan'].includes(t)||words.includes(t))values.push(t)
      }
    }
  }
  return values
}
function compare(problem,source,t,r){
  if(!r.loops)return 'Cần dùng vòng lặp để xử lý dữ liệu.'
  if(t.inputs&&!r.inPos)return 'Cần INPUT một giá trị tìm kiếm.'
  if([3,4,9,10].includes(problem)){
    if(typeof r.found!=='boolean')return 'Sử dụng biến Boolean Found để ghi nhận khi tìm thấy.'
    if(problem===3){
      const pos=t.data.RaceNo.indexOf(t.inputs[0]),last=pos<0?120:pos+1
      const walk=r.visited.get('RACENO')||[]
      if(walk.length!==last||walk.some((v,k)=>v!==k+1)||r.found!==(pos>=0))return 'Duyệt RaceNo từ 1 và dừng ngay khi khớp. Kiểm tra Found khi không có mã.'
    }
    if(problem===9){
      const walk=r.visited.get('BOOK')||[]
      if(walk.length!==t.data.Book.length||walk.some((v,i)=>v!==i+1)||r.found!==t.data.Book.includes(t.inputs[0]))return 'Duyệt Book từ 1 đến 6, đếm cả các bản sau lần khớp đầu tiên và kiểm tra cờ Found.'
    }
    if(problem===4||problem===10){
      const desc=problem===10,key=desc?'Code':'Ticket',items=t.data[key]
      let lo=1,hi=items.length,expected=[]
      while(lo<=hi){
        const mid=Math.floor((lo+hi)/2),v=items[mid-1]
        expected.push(mid)
        if(v===t.inputs[0])break
        if(desc?v>t.inputs[0]:v<t.inputs[0])lo=mid+1
        else hi=mid-1
      }
      const walk=r.visited.get(key.toUpperCase())||[]
      if(!/\bDIV\b/i.test(source)||walk.join()!==expected.join()||r.found!==items.includes(t.inputs[0]))return desc?'Dùng DIV, kiểm tra Found và so với Code[Mid]. Mã lớn hơn nằm bên trái trong dãy giảm dần.':'Kiểm tra Found và các vị trí đã so sánh. Dùng DIV và so với Ticket[Mid].'
    }
  }
  const vals=extract(r.output,t.expected)
  for(let i=0;i<Math.max(vals.length,t.expected.length);i++){
    const a=vals[i],b=t.expected[i]
    if(a===b||(typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)<1e-7))continue
    const print=v=>String(v).slice(0,45)
    return 'Giá trị xuất thứ '+(i+1)+' · cần '+(b===undefined?'kết thúc':print(b))+', nhận '+(a===undefined?'thiếu dữ liệu':print(a))+'.'
  }
  return ''
}
export function grade(id,source){
  const data=fixtures(id),total=data.length
  let program
  try{program=parse(source)}
  catch(e){return {error:e.message,passed:0,total,cases:[]}}
  const cases=[]
  for(const t of data){
    try{
      const result=execute(program,t.data,t.inputs)
      const issue=compare(id,source.replace(/\/\/.*/g,''),t,result)
      cases.push({name:t.name,ok:!issue,issue,preview:result.output.slice(0,12).map(r=>r.join('')).join('\n').slice(0,500)})
    }catch(e){cases.push({name:t.name,ok:false,issue:e.message})}
  }
  return {passed:cases.filter(t=>t.ok).length,total,cases}
}
