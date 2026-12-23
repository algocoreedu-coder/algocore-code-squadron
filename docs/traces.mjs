// Steps pair a one-based line number with variable values, reasoning and a data snapshot.
const options={
 mean:['Có giá trị thiếu','Không có dữ liệu','Toàn số 0'],
 extreme:['Giữ lần đầu','Giữ lần cuối'],
 bubble:['Dãy chưa sắp xếp','Đã tăng dần','Giảm dần ban đầu'],
 linear:['Khớp đầu tiên','Không tìm thấy','Ở ô cuối'],
 ascending:['Khớp ở ô cuối cùng xét','Không tìm thấy','Mã lớn nhất'],
 descending:['Tìm trong dãy giảm','Không tìm thấy','Mã nhỏ nhất'],
 rows:['2 học sinh, 3 môn','3 học sinh, 2 môn'],
 columns:['2 vòng, 3 đội','3 vòng, 2 đội']
}
export function variants(kind){return options[kind]??[]}
const tape=(a,hot=[],lo=1,hi=a.length)=>({cells:[a.slice()],hot,lo,hi})
const set=(line,state,message,grid)=>[line,state,message,grid]

function search(kind,variant,custom){
 const linear=kind==='linear',desc=kind==='descending'
 const A=linear?[8,17,4,17,25]:desc?[98,87,76,64,53,42,31,20]:[12,20,32,44,55,66,71,83]
 const target=custom??(linear?[17,13,25]:desc?[31,50,20]:[32,33,83])[variant]
 const code=linear?`Found ← FALSE
I ← 1
WHILE I <= N AND NOT Found DO
    IF A[I] = Target THEN
        Found ← TRUE
    ELSE
        I ← I + 1
    ENDIF
ENDWHILE
IF Found THEN
    OUTPUT I
ELSE
    OUTPUT "Not found"
ENDIF`:`Found ← FALSE
Left ← 1
Right ← N
WHILE Left <= Right AND NOT Found DO
    Mid ← DIV(Left + Right, 2)
    IF A[Mid] = Target THEN
        Found ← TRUE
    ELSE
        IF Target ${desc?'<':'>'} A[Mid] THEN
            Left ← Mid + 1
        ELSE
            Right ← Mid - 1
        ENDIF
    ENDIF
ENDWHILE
IF Found THEN
    OUTPUT Mid
ELSE
    OUTPUT "Not found"
ENDIF`
 let lo=1,hi=A.length,found=0
 const bounds=()=>linear?'I = '+lo:'Left = '+lo+' · Right = '+hi
 const steps=[set(1,'N = '+A.length+' · Target = '+target,'Đặt Found về FALSE. Chưa kiểm tra phần tử nào.',tape(A))]
 while(lo<=hi){
   const mid=linear?lo:Math.floor((lo+hi)/2),v=A[mid-1]
   const grid=tape(A,[mid],lo,hi)
   steps.push(set(linear?4:5,bounds()+(linear?'':' · Mid = '+mid),'A['+mid+'] = '+v+'. So sánh giá trị này với '+target+'.',grid))
   if(v===target){
     found=mid
     steps.push(set(linear?5:7,'Found = TRUE · '+(linear?'I':'Mid')+' = '+mid,'Đã khớp. Giữ nguyên chỉ số để xuất.',grid))
     break
   }
   const right=linear||(desc?target<v:target>v)
   if(right)lo=mid+1
   else hi=mid-1
   const reason=linear?'Không khớp. Tăng I một đơn vị.':target+(target>v?' > ':' < ')+v+'. Loại ô giữa và phần bên '+(right?'trái.':'phải.')
   steps.push(set(linear?7:right?10:12,bounds(),reason+(lo===hi?' Còn đúng một ô.':''),tape(A,[],lo,hi)))
 }
 steps.push(set((linear?11:17)+(found?0:2),'OUTPUT '+(found||'Not found'),found?'Trả về vị trí '+found+'.':linear?'I đã vượt N. Không đọc ngoài mảng.':'Left > Right. Đoạn tìm kiếm đã rỗng.',tape(A,found?[found]:[],lo,hi)))
 return {code,steps,target}
}
function mean(variant){
 const a=[[0,12,-1,9,0,15],[-1,-1,-1,-1,-1,-1],[0,0,0,0,0,0]][variant]
 const steps=[set(2,'Total = 0 · Count = 0','-1 là số đo thiếu. Số 0 là số đo hợp lệ.',tape(a))]
 let total=0,n=0
 a.forEach((x,i)=>{
   if(x!==-1){total+=x;n++}
   steps.push(set(x===-1?4:6,'I = '+(i+1)+' · Total = '+total+' · Count = '+n,x===-1?'Bỏ qua -1, giữ nguyên cả hai biến.':'Cộng '+x+' vào Total và tăng Count thêm 1.',tape(a,[i+1])))
 })
 steps.push(set(n?10:12,'OUTPUT '+(n?Math.round(total*10/n)/10:'No data'),n?'Chia '+total+' cho '+n+' rồi làm tròn đến một chữ số thập phân.':'Không có số đo hợp lệ nên không thực hiện phép chia.',tape(a)))
 return {code:`Total ← 0
Count ← 0
FOR I ← 1 TO 6
    IF A[I] <> -1 THEN
        Total ← Total + A[I]
        Count ← Count + 1
    ENDIF
NEXT I
IF Count > 0 THEN
    OUTPUT ROUND(Total / Count, 1)
ELSE
    OUTPUT "No data"
ENDIF`,steps}
}
function extreme(last){
 const a=[-8,-2,-9,-2,-9]
 let h=1,l=1
 const record=(i,line)=>set(line,'HighPos = '+h+' · LowPos = '+l,'Cao nhất '+a[h-1]+', thấp nhất '+a[l-1]+'. '+(i===1?'Dùng ô đầu để khởi tạo.':'Vừa xét A['+i+'] = '+a[i-1]+'.'),tape(a,[i]))
 const steps=[record(1,2)]
 for(let i=2;i<=a.length;i++){
   if(last?a[i-1]>=a[h-1]:a[i-1]>a[h-1])h=i
   if(last?a[i-1]<=a[l-1]:a[i-1]<a[l-1])l=i
   steps.push(record(i,h===i?5:l===i?8:7))
 }
 steps.push(set(11,'OUTPUT '+h+', '+l,'Giữ lần '+(last?'cuối':'đầu')+' của cả hai cực trị. Khoảng biến thiên bằng 7.',tape(a,[h,l])))
 return {code:`HighPos ← 1
LowPos ← 1
FOR I ← 2 TO 5
    IF A[I] >${last?'=':''} A[HighPos] THEN
        HighPos ← I
    ENDIF
    IF A[I] <${last?'=':''} A[LowPos] THEN
        LowPos ← I
    ENDIF
NEXT I
OUTPUT HighPos, LowPos`,steps}
}
function bubble(variant){
 const a=[[4,1,3,2],[1,2,3,4],[4,3,2,1]][variant]
 const steps=[set(1,'N = 4','Sắp xếp tăng dần bằng ba lượt. Ô đang xét có viền sáng.',tape(a))]
 for(let pass=1;pass<4;pass++){
   for(let i=1;i<=4-pass;i++){
     const x=a[i-1],y=a[i],info='Pass = '+pass+' · I = '+i
     steps.push(set(3,info,x+' > '+y+' → '+(x>y?'TRUE. Cần đổi chỗ.':'FALSE. Giữ nguyên.'),tape(a,[i,i+1],1,5-pass)))
     if(x>y){
       a[i-1]=y;a[i]=x
       steps.push(set(6,info+' · Temp = '+x,'Đã đổi hai giá trị. Biến tạm giữ giá trị cũ bên trái.',tape(a,[i,i+1],1,5-pass)))
     }
   }
   steps.push(set(9,'Xong lượt '+pass,'Đã cố định '+pass+' phần tử bên phải.',tape(a,[],1,4-pass)))
 }
 steps.push(set(9,'A = ['+a.join(', ')+']','Đã sắp xếp xong. Mỗi phần tử đều không lớn hơn phần tử kế tiếp.',tape(a)))
 return {code:`FOR Pass ← 1 TO N - 1
    FOR I ← 1 TO N - Pass
        IF A[I] > A[I + 1] THEN
            Temp ← A[I]
            A[I] ← A[I + 1]
            A[I + 1] ← Temp
        ENDIF
    NEXT I
NEXT Pass`,steps}
}
function matrix(byRow,variant){
 const cells=byRow?[[[68,70,71],[65,70,73]],[[70,80],[32,64],[80,92]]][variant]:[[[9,14,5],[11,7,6]],[[12,3],[2,1],[5,16]]][variant]
 const rows=cells.length,cols=cells[0].length
 const grid=(r,c)=>({cells,row:r,col:c})
 let qualified=0
 const steps=[set(1,'Rows = '+rows+' · Cols = '+cols,byRow?'Mỗi hàng là một học sinh. Mỗi cột là một môn.':'Mỗi hàng là một vòng thi. Mỗi cột là một đội.',grid())]
 const output=[]
 for(let i=1;i<=(byRow?rows:cols);i++){
   let total=0
   const name=(byRow?'Học sinh ':'Đội ')+i
   steps.push(set(byRow?2:3,name+' · Total = 0','Đặt lại tổng cho '+(byRow?'hàng ':'cột ')+i+'.',grid(byRow?i:0,byRow?0:i)))
   for(let j=1;j<=(byRow?cols:rows);j++){
     const [r,c]=byRow?[i,j]:[j,i],v=cells[r-1][c-1]
     total+=v
     steps.push(set(byRow?4:5,'R = '+r+' · C = '+c+' · Total = '+total,'Cộng ô ['+r+', '+c+']. '+(total-v)+' + '+v+' = '+total+'.',grid(r,c)))
   }
   if(!byRow&&total>=20)qualified++
   const result=byRow?Math.round(total/cols):total
   output.push(result)
   steps.push(set(byRow?6:10,name+' · OUTPUT '+result,byRow?'Làm tròn '+total+' / '+cols+' đến số nguyên.':'Xét ngưỡng 20 một lần. Qualified = '+qualified+'.',grid(byRow?i:0,byRow?0:i)))
 }
 steps.push(set(byRow?7:12,byRow?'Điểm trung bình · '+output.join(', '):'OUTPUT '+qualified,byRow?'Mỗi hàng có điểm trung bình riêng.':'Tổng theo đội là '+output.join(', ')+'. Có '+qualified+' đội đủ 20 điểm.',grid()))
 const code=byRow?`FOR R ← 1 TO Rows
    Total ← 0
    FOR C ← 1 TO Cols
        Total ← Total + Mark[R, C]
    NEXT C
    OUTPUT ROUND(Total / Cols, 0)
NEXT R`:`Qualified ← 0
FOR C ← 1 TO Cols
    Total ← 0
    FOR R ← 1 TO Rows
        Total ← Total + Score[R, C]
    NEXT R
    IF Total >= 20 THEN
        Qualified ← Qualified + 1
    ENDIF
    OUTPUT Total
NEXT C
OUTPUT Qualified`
 return {code,steps}
}
export function demoFor(demo,variant=0,target){
 if(typeof demo!=='string')return demo
 if(demo==='mean')return mean(variant)
 if(demo==='extreme')return extreme(variant)
 if(demo==='bubble')return bubble(variant)
 if(demo==='rows'||demo==='columns')return matrix(demo==='rows',variant)
 return search(demo,variant,target)
}
