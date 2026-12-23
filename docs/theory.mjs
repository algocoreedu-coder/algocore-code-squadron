// Original revision material. The first choice is the key. The view shuffles choices.
function ask(prompt,answer,other,another,why){
 return {prompt,options:[answer,other,another],why}
}
function lesson(title,english,rules,trap,demo,...questions){
 return {title,english,rules,trap,demo,questions}
}
const trace=(code,...steps)=>({code,steps})
export const chapters=[
 {title:'Đọc một thuật toán',pages:'25, 35–38'},
 {title:'Nhập, xuất và tính toán',pages:'38–41'},
 {title:'Điều kiện và rẽ nhánh',pages:'40, 42'},
 {title:'Nhiều nhánh và chuỗi',pages:'41, 43'},
 {title:'Vòng lặp FOR và WHILE',pages:'44–45'},
 {title:'Kiểm tra dữ liệu và lỗi',pages:'26, 45',labs:[1,7]},
 {title:'Chương trình con và tệp',pages:'46–48'},
 {title:'Mảng một chiều',pages:'38–39, 44',labs:[0,6,7]},
 {title:'Cực trị và sắp xếp',pages:'26, 38, 44',labs:[2,8]},
 {title:'Tìm kiếm tuyến tính',pages:'26, 38, 45',labs:[3,9]},
 {title:'Tìm kiếm nhị phân',pages:'38, 40, 45',extension:true,labs:[4,10]},
 {title:'Mảng hai chiều',pages:'38, 44',labs:[5,11]}
]
export const lessons=[
lesson('Từ bài toán đến mã giả','Algorithm · input, process, output',[
 'Thuật toán là dãy bước rõ ràng, hữu hạn để giải một bài toán. Pseudocode mô tả các bước bằng từ khóa và biểu thức để người đọc có thể thực hiện theo.',
 'Xác định dữ liệu vào (input), phép xử lý (process) và thông tin cần xuất (output). Chia bài lớn thành việc nhỏ như nhập, kiểm tra, tính rồi báo cáo. Đó là decomposition.',
 'Ba cấu trúc cơ bản là tuần tự (sequence), lựa chọn (selection) và lặp (iteration). Ví dụ, đọc điểm rồi in điểm là tuần tự. Xét đạt hay trượt cần lựa chọn. Xử lý cả lớp cần lặp.',
 'Viết lệnh theo thứ tự. Dùng tên gợi nghĩa, từ khóa in hoa và thụt lề để thấy khối lệnh. Sau // là lời chú thích giúp giải thích mục đích.'
],'Một ví dụ cho biết kết quả cần đạt. Thuật toán vẫn phải xử lý được dữ liệu khác.',
trace(`// Each box holds 6 books
INPUT Boxes
Books ← Boxes * 6
OUTPUT Books`,
 [2,'Boxes = 4','Người dùng nhập 4 thùng. Dòng chú thích không chạy.'],
 [3,'Books = 24','Nhân số thùng với 6 cuốn mỗi thùng.'],
 [4,'OUTPUT 24','In số sách. Nếu nhập 5 thùng, cùng thuật toán sẽ in 30.']),
ask('Each full box holds six books. Which input is needed to calculate the total number of books in a delivery of full boxes?','Number of boxes','Total books','The word OUTPUT','Số sách mỗi thùng đã biết. Chỉ cần nhập số thùng.'),
ask('Which action is processing in a program that prints a bill?','Multiply price by quantity','Read the price','Display the total','Phép nhân biến dữ liệu đầu vào thành kết quả.'),
ask('What is decomposition?','Splitting a problem into smaller tasks','Repeating the same line','Printing every variable','Tách việc giúp viết và kiểm thử từng phần riêng.')),
lesson('Biến, hằng và kiểu dữ liệu','Variables · constants · data types',[
 'Biến có tên, kiểu và giá trị có thể thay đổi. DECLARE Lives : INTEGER khai báo nơi lưu số nguyên. Phải gán hoặc nhập trước khi đọc.',
 'INTEGER lưu số nguyên, REAL lưu số có phần thập phân, BOOLEAN nhận TRUE hoặc FALSE. CHAR là một kí tự như \'A\'. STRING là chuỗi như "A", "007" hoặc chuỗi rỗng "".',
 'CONSTANT đặt tên cho một giá trị cố định viết trực tiếp. Chọn tên mô tả ý nghĩa, không dùng từ khóa. Không tạo hai biến chỉ khác chữ hoa, chữ thường.'
],'Mã học sinh 007 cần giữ hai số 0 ở đầu. Chọn STRING ngay cả khi mọi kí tự đều là chữ số.',
trace(`CONSTANT Limit ← 3
DECLARE Lives : INTEGER
DECLARE Ready : BOOLEAN
Lives ← Limit
Ready ← Lives > 0
OUTPUT Ready`,
 [1,'Limit = 3','Limit giữ nguyên suốt chương trình.'],
 [3,'Lives, Ready chưa có giá trị','Hai khai báo quy định kiểu dữ liệu.'],
 [4,'Lives = 3','Sao chép giá trị của hằng vào biến.'],
 [5,'Ready = TRUE','Phép so sánh cho kết quả Boolean.'],
 [6,'OUTPUT TRUE','Xuất giá trị hiện tại của Ready.']),
ask('Which type preserves a code such as "007"?','STRING','INTEGER','REAL','Chuỗi giữ từng kí tự, kể cả số 0 đứng trước.'),
ask('Which declaration fits a temperature of −2.5 °C?','DECLARE Temp : REAL','DECLARE Temp : INTEGER','DECLARE Temp : BOOLEAN','REAL cho phép phần thập phân.'),
ask('Which statement defines a value that must stay fixed?','CONSTANT Size ← 8','DECLARE Size : INTEGER','Size ← Size + 1','CONSTANT gắn tên với giá trị cố định.')),
lesson('Gán giá trị và nhập xuất','Sequence · assignment · INPUT · OUTPUT',[
 'INPUT đọc một giá trị vào biến. OUTPUT hiển thị giá trị của biểu thức. Văn bản đặt trong dấu nháy kép, còn tên biến không có nháy.',
 'Biểu thức ghép giá trị, biến và phép toán để cho ra kết quả. Ví dụ, khi Price bằng 4 thì Price * 3 có giá trị 12. OUTPUT có thể xuất nhiều mục cách nhau bằng dấu phẩy.',
 'Với X ← X + 1, tính vế phải bằng giá trị cũ rồi thay giá trị bên trái. Dấu = dùng để kiểm tra bằng nhau.',
 'Lệnh chạy từ trên xuống. Gán Y ← X sao chép giá trị hiện thời của X. Khi X đổi, Y vẫn giữ giá trị đã sao chép.'
],'OUTPUT "X" in chữ X. OUTPUT X in giá trị đang lưu trong X.',
trace(`INPUT X
Y ← X
X ← X + 1
OUTPUT "Old ", Y
OUTPUT "New ", X`,
 [1,'X = 7','Nhập số nguyên 7.'],
 [2,'X = 7 · Y = 7','Sao chép X sang Y.'],
 [3,'X = 8 · Y = 7','Chỉ X thay đổi.'],
 [4,'OUTPUT Old 7','Ghép nhãn với giá trị cũ.'],
 [5,'OUTPUT New 8','Đọc giá trị mới của X.']),
ask('X is 4. After Y ← X and X ← 9, what is Y?','4','9','13','Y giữ bản sao của 4.'),
ask('Which statement stores the next input in Age?','INPUT Age','OUTPUT Age','Age = INPUT','INPUT cần một biến đích.'),
ask('Score is 8. What does OUTPUT "Score" display?','Score','8','"8"','Dấu nháy biến nội dung thành văn bản.')),
lesson('Phép tính và hàm thư viện','Arithmetic · DIV · MOD · ROUND · RANDOM',[
 'Dùng +, -, *, / và ^ cho cộng, trừ, nhân, chia và lũy thừa. Nhân và chia được tính trước cộng và trừ. Dùng ngoặc để chỉ rõ thứ tự.',
 'Với hai số nguyên không âm và số chia khác 0, DIV(a, b) trả về thương nguyên, MOD(a, b) trả về số dư. MOD(N, 2) = 0 kiểm tra số chẵn.',
 'ROUND(X, n) làm tròn đến n chữ số sau dấu thập phân. RANDOM() cho số thực từ 0 đến 1, có thể gồm hai đầu mút. Phân biệt làm tròn kết quả với bỏ phần lẻ.'
],'Khi đề yêu cầu xét ngưỡng trên giá trị gốc, chỉ làm tròn lúc xuất. Kiểm tra mẫu số trước phép chia.',
trace(`Items ← 17
Full ← DIV(Items, 5)
LeftOver ← MOD(Items, 5)
Share ← ROUND(Items / 3, 1)
OUTPUT Full, LeftOver, Share`,
 [1,'Items = 17','Có 17 món đồ.'],
 [2,'Full = 3','Mỗi hộp 5 món. Có 3 hộp đầy.'],
 [3,'LeftOver = 2','17 = 3 × 5 + 2.'],
 [4,'Share = 5.7','Chia cho 3 rồi làm tròn một chữ số.'],
 [5,'OUTPUT 3, 2, 5.7','Ba kết quả được xuất theo thứ tự.']),
ask('What is DIV(23, 4)?','5','3','5.75','Có 5 nhóm đủ 4, còn dư 3.'),
ask('Which test is TRUE for every odd positive integer N and FALSE for every even positive integer N?','MOD(N, 2) = 1','DIV(N, 2) = 1','MOD(N, 2) = 0','Số lẻ dương chia 2 dư 1.'),
ask('What is ROUND((8 + 6) / 3, 1)?','4.7','4.6','10.0','14 chia 3 xấp xỉ 4,667. Làm tròn một chữ số được 4,7.')),
lesson('So sánh và logic','Relational operators · AND · OR · NOT',[
 'So sánh bằng =, khác <>, nhỏ hơn <, lớn hơn >, nhỏ hơn hoặc bằng <=, lớn hơn hoặc bằng >=. Kết quả là TRUE hoặc FALSE.',
 'AND cần cả hai điều kiện cùng đúng. OR cần ít nhất một điều kiện đúng, kể cả khi cả hai đúng. NOT đảo giá trị Boolean.',
 'Trong đoạn từ 20 đến 30 kể cả hai đầu, dùng X >= 20 AND X <= 30. Ngoài đoạn, dùng X < 20 OR X > 30. Thử 19, 20, 30 và 31.'
],'Viết đầy đủ hai phép so sánh. X = 1 OR 2 thiếu điều kiện X = 2 ở vế sau.',
trace(`X ← 30
LowerOK ← X >= 20
UpperOK ← X <= 30
Valid ← LowerOK AND UpperOK
OUTPUT NOT Valid`,
 [1,'X = 30','Lấy ví dụ đúng biên trên.'],
 [2,'LowerOK = TRUE','30 lớn hơn 20.'],
 [3,'UpperOK = TRUE','Dấu <= giữ lại giá trị bằng 30.'],
 [4,'Valid = TRUE','Cả hai vế đều đúng.'],
 [5,'OUTPUT FALSE','NOT đảo TRUE thành FALSE.']),
ask('Which operator means not equal in Cambridge pseudocode?','<>','←','>=','Dấu <> so sánh hai giá trị khác nhau.'),
ask('Which test accepts exactly the values from 1 to 9 inclusive?','X >= 1 AND X <= 9','X > 1 AND X < 9','X >= 1 OR X <= 9','Cả hai cận đều cần lấy bằng và cùng được thoả mãn.'),
ask('Found is FALSE and I is 4. What is (I <= 4) AND NOT Found?','TRUE','FALSE','4','Cả 4 <= 4 và NOT FALSE đều đúng.')),
lesson('Chọn một nhánh xử lý','IF · THEN · ELSE · ENDIF',[
 'IF đánh giá một điều kiện Boolean. Khi đúng, chương trình chạy nhánh THEN. Nếu sai, chương trình chạy ELSE nếu có, rồi tiếp tục sau ENDIF.',
 'Một IF lồng trong ELSE chỉ được kiểm tra nếu điều kiện ngoài sai. Khi chia nhiều mức điểm, có thể kiểm tra từ ngưỡng cao nhất xuống.',
 'Hai IF độc lập có thể cùng chạy. Dùng IF lồng nếu mỗi đối tượng chỉ được xếp một loại.'
],'Mỗi IF cần một ENDIF. Thử đúng giá trị ở ngưỡng để phân biệt > và >=.',
trace(`Mark ← 55
IF Mark >= 70
  THEN
    OUTPUT "Distinction"
  ELSE
    IF Mark >= 55
      THEN
        OUTPUT "Merit"
      ELSE
        OUTPUT "Other"
    ENDIF
ENDIF`,
 [1,'Mark = 55','Đọc điểm cần xếp loại.'],
 [2,'55 >= 70 → FALSE','Bỏ qua nhánh Distinction.'],
 [6,'55 >= 55 → TRUE','Đúng ngay tại cận dưới của Merit.'],
 [8,'OUTPUT Merit','Chỉ nhánh này xuất kết quả.']),
ask('IF X > 5 THEN OUTPUT "High" ELSE OUTPUT "Low" ENDIF. What is printed for X = 5?','Low','High','High and Low','5 > 5 sai nên chạy ELSE.'),
ask('Two independent IF statements both have TRUE conditions. How many THEN blocks run?','2','1','0','Mỗi IF tự kiểm tra điều kiện riêng.'),
ask('How many ENDIF keywords close an IF that contains one more IF?','2','1','3','Mỗi IF cần một từ khóa đóng riêng.')),
lesson('Chọn theo một giá trị','CASE OF · OTHERWISE · ENDCASE',[
 'CASE OF so khớp một biến với các giá trị đã liệt kê. Khi tìm được trường hợp phù hợp, chỉ lệnh của trường hợp đó được thực hiện.',
 'OTHERWISE đứng cuối và xử lý giá trị chưa được liệt kê. Nếu bỏ nhánh này và không có trường hợp khớp, chương trình đi tiếp sau ENDCASE.',
 'Dùng CASE cho menu hoặc mã trạng thái. Khi cần kết hợp nhiều biến và điều kiện, IF thường dễ đọc hơn.'
],'Không cần nhập lệnh thoát sau mỗi nhánh CASE. Nhớ kết thúc toàn bộ khối bằng ENDCASE.',
trace(`INPUT Choice
CASE OF Choice
  1 : OUTPUT "Play"
  2 : OUTPUT "Study"
  OTHERWISE OUTPUT "Retry"
ENDCASE`,
 [1,'Choice = 2','Người dùng chọn mục 2.'],
 [3,'2 = 1 → FALSE','Không khớp mục Play.'],
 [4,'OUTPUT Study','Mục 2 khớp. Không xét OTHERWISE.'],
 [6,'ENDCASE','Tiếp tục sau khối lựa chọn.']),
ask('A CASE lists 1 and 2. Choice is 8. Which clause handles it if present?','OTHERWISE','THEN','UNTIL','OTHERWISE xử lý giá trị không khớp.'),
ask('Which keyword ends a CASE statement?','ENDCASE','ENDSELECT','ENDIF','CASE OF đi cùng ENDCASE.'),
ask('Which is a good use of CASE OF?','Choosing a menu action by one code','Summing every item in an array','Repeating input until valid','Một mã menu quyết định đúng một hành động.')),
lesson('Xử lý chuỗi','STRING · LENGTH · SUBSTRING · UCASE · LCASE',[
 'LENGTH(Text) trả về số kí tự, kể cả dấu cách. Chuỗi rỗng có độ dài 0. Trong phần ôn này, kí tự đầu có vị trí 1.',
 'SUBSTRING(Text, Start, Size) lấy Size kí tự kể từ Start. Vị trí cuối là Start + Size - 1.',
 'UCASE và LCASE trả về văn bản viết hoa hoặc thường. Muốn thay đổi biến gốc, gán kết quả trở lại biến đó.'
],'Tham số thứ ba của SUBSTRING là số kí tự cần lấy. Với mảng, dùng cận chỉ số đã khai báo để duyệt.',
trace(`Label ← "ab 72"
N ← LENGTH(Label)
Prefix ← UCASE(SUBSTRING(Label, 1, 2))
Tail ← SUBSTRING(Label, 4, 2)
OUTPUT Prefix, Tail`,
 [1,'Label = "ab 72"','Dấu cách nằm tại vị trí 3.'],
 [2,'N = 5','Có 2 chữ, 1 dấu cách và 2 chữ số.'],
 [3,'Prefix = "AB"','Lấy hai chữ đầu rồi đổi thành chữ hoa.'],
 [4,'Tail = "72"','Lấy vị trí 4 và 5.'],
 [5,'OUTPUT AB, 72','Cả hai giá trị vẫn có kiểu STRING.']),
ask('What is LENGTH("A B")?','3','2','4','Dấu cách cũng là một kí tự.'),
ask('Using position 1 for the first character, what is SUBSTRING("PLANE", 2, 3)?','LAN','LA','PLA','Lấy ba kí tự ở 2, 3 và 4.'),
ask('Which expression returns "pilot" from "PiLot"?','LCASE("PiLot")','UCASE("PiLot")','LENGTH("PiLot")','LCASE đổi toàn bộ chữ cái thành chữ thường.')),
lesson('Lặp theo bộ đếm','FOR · TO · STEP · NEXT',[
 'Dùng FOR khi biết dãy chỉ số cần duyệt. FOR I ← 1 TO N lần lượt gán cho I các số nguyên từ 1 đến N, gồm cả N nếu N >= 1.',
 'STEP mặc định bằng 1. STEP 2 nhảy cách một số, STEP -1 đếm lùi. Dừng khi bước tiếp theo vượt qua cận cuối theo hướng đang đi.',
 'NEXT I khép khối. Khi lồng hai vòng, dùng hai biến đếm riêng. Với 2 lượt ngoài và 3 lượt trong mỗi lần, thân trong chạy 6 lần.'
],'Nếu hai cận bằng nhau, thân FOR chạy một lần. Nếu đi từ 5 đến 1 mà bỏ STEP -1, thân vòng lặp không chạy.',
trace(`Total ← 0
FOR I ← 5 TO 1 STEP -2
    Total ← Total + I
NEXT I
OUTPUT Total`,
 [1,'Total = 0','Khởi tạo một lần trước vòng lặp.'],
 [3,'I = 5 · Total = 5','Lần đầu cộng 5.'],
 [3,'I = 3 · Total = 8','Mỗi bước giảm 2.'],
 [3,'I = 1 · Total = 9','Cận cuối vẫn được tính.'],
 [5,'OUTPUT 9','Giá trị kế tiếp là -1, đã vượt qua cận 1.']),
ask('How many times does FOR I ← 2 TO 6 execute with the default step?','5','4','6','Các giá trị là 2, 3, 4, 5 và 6.'),
ask('Which sequence does FOR I ← 7 TO 2 STEP -2 visit?','7, 5, 3','7, 5, 3, 2','7, 6, 5, 4, 3, 2','Sau 3 là 1, đã nhỏ hơn 2.'),
ask('A loop runs 3 times. An inner loop runs 4 times each time. How often does the inner body run?','12','7','4','Có 3 nhóm, mỗi nhóm 4 lượt.')),
lesson('Lặp khi điều kiện còn đúng','WHILE · DO · ENDWHILE',[
 'WHILE kiểm tra điều kiện trước mỗi lượt. Nếu điều kiện sai ngay từ đầu, thân vòng lặp chạy 0 lần.',
 'Khởi tạo biến điều khiển trước vòng lặp. Trong thân phải có cách làm điều kiện trở thành FALSE, ví dụ tăng chỉ số hoặc đọc giá trị mới.',
 'Giá trị báo dừng (sentinel) đánh dấu kết thúc dữ liệu. Kiểm tra trước khi cộng để tránh tính cả dấu dừng.'
],'Khi xử lý chuỗi INPUT, quên đọc giá trị tiếp theo có thể khiến vòng lặp xử lý mãi cùng một số.',
trace(`Total ← 0
INPUT X
WHILE X <> -1 DO
    Total ← Total + X
    INPUT X
ENDWHILE
OUTPUT Total`,
 [2,'X = 4 · Total = 0','Luồng nhập lần lượt là 4, 7, -1.'],
 [4,'Total = 4','4 khác -1 nên được cộng.'],
 [5,'X = 7','Đọc số tiếp theo.'],
 [4,'Total = 11','7 cũng khác -1.'],
 [5,'X = -1','Đã gặp giá trị báo dừng.'],
 [3,'X <> -1 → FALSE','Thoát trước khi cộng -1.'],
 [7,'OUTPUT 11','Tổng chỉ gồm 4 và 7.']),
ask('How many times can a WHILE body run if its first condition is FALSE?','0','1','It must run twice','WHILE kiểm tra trước khi vào thân.'),
ask('I starts at 1. WHILE I <= 3 DO increments I by 1 each time. What is I on exit?','4','3','2','Sau lượt với I = 3, I tăng lên 4 rồi điều kiện sai.'),
ask('Inputs are 6, 0, 2, −1. The sentinel is −1. How many data values are processed?','3','4','2','Ba giá trị hợp lệ là 6, 0 và 2.')),
lesson('Nhập lại và kiểm tra hợp lệ','REPEAT · UNTIL · validation',[
 'REPEAT chạy thân trước rồi kiểm tra UNTIL. Điều kiện TRUE làm vòng lặp dừng. Dùng khi cần nhập ít nhất một lần.',
 'Validation kiểm tra dữ liệu có tuân theo quy tắc. Có thể kiểm tra sự hiện diện, độ dài, kiểu dữ liệu, phạm vi, khuôn dạng hoặc chữ số kiểm tra (check digit).',
 'Với điểm nguyên từ 0 đến 100, cần đúng kiểu số, rồi mới kiểm tra cả hai cận. Một điểm 80 hợp lệ vẫn có thể bị nhập nhầm từ 08.'
],'Điều kiện UNTIL mô tả lúc được dừng. WHILE mô tả lúc còn tiếp tục. Hai điều kiện thường đảo nhau.',
trace(`REPEAT
    INPUT Mark
UNTIL Mark >= 0 AND Mark <= 100
OUTPUT Mark`,
 [2,'Mark = -2','Giả sử đầu vào đều là số nguyên, theo thứ tự -2, 104, 0.'],
 [3,'FALSE','-2 thấp hơn cận dưới, phải nhập lại.'],
 [2,'Mark = 104','Giá trị thứ hai vượt 100.'],
 [3,'FALSE','Vẫn chưa được dừng.'],
 [2,'Mark = 0','Giá trị thứ ba nằm đúng biên dưới.'],
 [3,'TRUE','Cả hai điều kiện cùng đúng.'],
 [4,'OUTPUT 0','Số 0 được chấp nhận.']),
ask('Which loop always executes its body at least once?','REPEAT … UNTIL','WHILE … DO','FOR I ← 3 TO 1','REPEAT thực hiện trước rồi mới kiểm tra điều kiện.'),
ask('Which check rejects an empty required username?','Presence check','Range check','Check digit','Kiểm tra sự hiện diện phát hiện trường bị bỏ trống.'),
ask('Which UNTIL condition accepts exactly the integers from 1 to 5 when input is already an integer?','X >= 1 AND X <= 5','X < 1 OR X > 5','X > 1 AND X < 5','Điều kiện dừng đúng khi giá trị nằm trong cả hai cận.')),
lesson('Kiểm thử và bảng truy vết','Verification · test data · dry run',[
 'Verification kiểm tra dữ liệu được sao chép đúng, bằng đối chiếu trực quan hoặc nhập hai lần rồi so sánh. Validation chỉ kiểm quy tắc hợp lệ.',
 'Với tuổi nguyên từ 11 đến 16, 13 là dữ liệu thông thường (normal), 25 là bất hợp lệ (abnormal). Hai cực trị hợp lệ (extreme) là 11 và 16. Bộ biên (boundary) thử 10, 11, 16, 17.',
 'Chạy tay từng lệnh. Ghi giá trị mới vào cột biến, ghi cả lời nhắc và dữ liệu xuất vào cột OUTPUT. Tìm dòng đầu có kết quả khác dự kiến. Ví dụ, sai dấu ở biên là lỗi logic dù chương trình vẫn chạy.'
],'Lỗi cú pháp như thiếu ENDIF có thể ngăn chạy. Lỗi lúc chạy như chia cho 0 chỉ xuất hiện với một số dữ liệu. Lỗi logic có thể cho đáp án sai mà vẫn chạy hết.',
trace(`Count ← 0
FOR I ← 1 TO 3
    IF Mark[I] > 50 THEN
        Count ← Count + 1
    ENDIF
NEXT I
OUTPUT Count`,
 [1,'Mark = [49, 50, 51] · Count = 0','Yêu cầu đếm điểm từ 50 trở lên. Đoạn mã này cố ý có một lỗi.'],
 [3,'I = 1 · 49 > 50 → FALSE','Bỏ qua 49 là đúng.'],
 [3,'I = 2 · 50 > 50 → FALSE','Lần đầu lệch yêu cầu. Đúng 50 cũng phải được tính.'],
 [4,'I = 3 · Count = 1','Chỉ có 51 làm tăng biến đếm.'],
 [7,'OUTPUT 1 · cần 2','Sửa > thành >= rồi chạy lại với cùng dữ liệu.']),
ask('Which action verifies a copied email address?','Enter it twice and compare','Check for an @ symbol','Check its length','Nhập hai lần giúp phát hiện sai khác khi sao chép.'),
ask('Valid integers range from 1 to 10 inclusive. Which set tests both limits and the first invalid integer beyond each limit?','0, 1, 10, 11','1, 10','2, 5, 9','Thử hai đầu mút và hai số bị loại gần nhất.'),
ask('A program runs but counts 49 as a pass when the pass mark is 50. What kind of error is this?','Logic error','Syntax error','Missing file','Thuật toán chạy được nhưng đưa ra quyết định sai.')),
lesson('Thủ tục, hàm và phạm vi','PROCEDURE · FUNCTION · parameters · scope',[
 'Chia việc lặp lại thành chương trình con có tên rõ nghĩa. Định nghĩa trước phần chương trình chính. Thủ tục thực hiện một việc, gọi bằng CALL. Dạng không tham số có thể viết CALL ShowMenu.',
 'Hàm khai báo kiểu kết quả bằng RETURNS và trả về một giá trị bằng RETURN. Dùng lời gọi hàm như một phần biểu thức, ví dụ Fee ← Price(3).',
 'Tham số nhận dữ liệu từ đối số ở lời gọi. Khai báo biến cục bộ trong chương trình con để lưu giá trị riêng của mỗi lần chạy. Biến toàn cục được khai báo bên ngoài và có thể được dùng ở nhiều nơi.'
],'Không thêm CALL trước hàm trong biểu thức. RETURN trả quyền điều khiển và giá trị về nơi gọi. OUTPUT chỉ hiển thị.',
trace(`FUNCTION Price(N : INTEGER) RETURNS INTEGER
    RETURN N * 3
ENDFUNCTION
PROCEDURE ShowFee(Fee : INTEGER)
    OUTPUT Fee
ENDPROCEDURE
CALL ShowFee(Price(4))`,
 [7,'Price(4)','Trước hết cần tính đối số cho ShowFee.'],
 [2,'N = 4 · RETURN 12','Hàm Price trả lại 4 × 3.'],
 [7,'CALL ShowFee(12)','Giá trị hàm được truyền cho tham số Fee.'],
 [5,'OUTPUT 12','Thủ tục xuất phí và kết thúc.']),
ask('Which statement correctly calls the procedure ShowFee with an argument?','CALL ShowFee(12)','RETURN ShowFee(12)','Fee ← ShowFee(12)','Thủ tục được gọi bằng CALL và không dùng như giá trị.'),
ask('Which keyword sends a computed value back from a function?','RETURN','RETURNS','OUTPUT','RETURNS chỉ khai báo kiểu kết quả. RETURN chuyển giá trị thực về nơi gọi.'),
ask('A variable declared inside a procedure is normally what kind of variable?','Local','Global','Constant','Biến cục bộ chỉ dùng trong phạm vi khai báo của nó.')),
lesson('Đọc và ghi tệp','OPENFILE · READFILE · WRITEFILE · CLOSEFILE',[
 'Biến trong bộ nhớ thường mất khi chương trình kết thúc. Tệp cho phép lưu dữ liệu để lần chạy sau có thể đọc lại.',
 'OPENFILE mở một tệp ở một chế độ. READFILE đọc một mục hoặc dòng vào biến. WRITEFILE ghi giá trị biến ra tệp đã mở để ghi.',
 'Đọc theo số dòng đã biết trong đề. Đóng từng tệp bằng CLOSEFILE sau khi dùng. Ví dụ này mô tả thao tác trên giấy, không truy cập tệp của máy.'
],'Mở FOR WRITE tạo tệp mới hoặc thay nội dung cũ. Kiểm tra tên tệp đích trước khi ghi.',
trace(`DECLARE Line : STRING
OPENFILE "in.txt" FOR READ
READFILE "in.txt", Line
CLOSEFILE "in.txt"
OPENFILE "out.txt" FOR WRITE
WRITEFILE "out.txt", Line
CLOSEFILE "out.txt"`,
 [2,'in.txt → READ','Tệp nguồn có một dòng là SKY.'],
 [3,'Line = "SKY"','Đọc dòng từ tệp vào biến.'],
 [4,'in.txt đã đóng','Nội dung vẫn còn trong Line.'],
 [5,'out.txt → WRITE','Chuẩn bị một tệp đích để ghi.'],
 [6,'out.txt nhận SKY','Ghi giá trị của biến Line.'],
 [7,'out.txt đã đóng','Hoàn tất việc sao chép một dòng.']),
ask('Which mode should be used to read existing scores?','READ','WRITE','OUTPUT','READ mở tệp nguồn để đọc.'),
ask('Which statement reads one line into Name from an open file?','READFILE "n.txt", Name','WRITEFILE "n.txt", Name','INPUT "n.txt"','READFILE cần tên tệp và biến nhận dữ liệu.'),
ask('What happens to existing data when a file is opened FOR WRITE here?','It is replaced','It is kept and appended to','It becomes read-only','Chế độ WRITE không giữ lại nội dung cũ.')),
lesson('Khai báo và duyệt mảng 1D','One-dimensional array · index · bounds',[
 'Mảng lưu nhiều phần tử cùng kiểu, dùng chung một tên. DECLARE A : ARRAY[1:4] OF INTEGER tạo bốn ô có chỉ số 1, 2, 3, 4.',
 'A[I] là giá trị tại vị trí I. INPUT A[I] ghi vào một ô. OUTPUT A[I] đọc một ô. Dùng vòng lặp khi cần lần lượt xử lý tất cả các ô.',
 'Với cận L và U, có U - L + 1 phần tử. Game dùng cận đầu 1. Khi đọc đề khác, luôn xem cận được khai báo.'
],'A[0] và A[5] đều nằm ngoài A[1:4]. Đừng nhầm số thứ tự của ô với số đang lưu trong ô đó.',
trace(`DECLARE A : ARRAY[1:4] OF INTEGER
FOR I ← 1 TO 4
    INPUT A[I]
NEXT I
OUTPUT A[3]`,
 [1,'A = [·, ·, ·, ·]','Chuẩn bị nhận lần lượt 9, 4, 7 và 2.'],
 [3,'I = 1 · A = [9, ·, ·, ·]','Ghi 9 vào ô đầu.'],
 [3,'I = 2 · A = [9, 4, ·, ·]','Ghi 4 vào ô thứ hai.'],
 [3,'I = 3 · A = [9, 4, 7, ·]','Ghi 7 vào ô thứ ba.'],
 [3,'I = 4 · A = [9, 4, 7, 2]','Điền xong cả mảng.'],
 [5,'OUTPUT 7','A[3] lưu giá trị 7.']),
ask('Which index is invalid for Data[1:8]?','0','1','8','Cận dưới bằng 1 và cận trên bằng 8.'),
ask('A[1:4] contains [9, 4, 7, 2]. If I = 2, what is A[I + 1]?','7','3','4','Tính I + 1 trước, sau đó đọc ô 3.'),
ask('Which statement changes the second element to 9?','A[2] ← 9','A[9] ← 2','A[2] = 9','Vế trái của phép gán là ô cần sửa.')),
lesson('Tổng, đếm và trung bình','Total · count · mean · percentage',[
 'Khởi tạo Total và Count bằng 0 trước khi duyệt. Cộng giá trị vào Total nhưng chỉ tăng Count thêm 1 cho mỗi phần tử thoả điều kiện.',
 'Tính Mean ← Total / Count nếu Count > 0. Khi lọc dữ liệu, cả tổng và mẫu số phải lấy cùng nhóm. Giá trị hợp lệ bằng 0 vẫn được đếm.',
 'Để tính phần trăm của một nhóm, lấy số phần tử của nhóm chia tổng số phần tử khảo sát rồi nhân 100. Dùng ROUND ở đúng bước đề yêu cầu.'
],'Không đặt Total ← 0 trong mỗi lượt cộng. Nếu không có dữ liệu hợp lệ, xử lý riêng để tránh chia cho 0.',
'mean',
ask('Valid readings are non-negative. In [0, −1, 8, 4], which divisor gives their mean?','3','4','2','0, 8, 4 đều hợp lệ. -1 bị loại.'),
ask('Count starts at 0. Inside the IF for an accepted bag, which update counts that bag once?','Count ← Count + 1','Count ← Count + Mass[I]','Count ← 0','Đếm số túi chỉ cần cộng một cho mỗi túi đạt.'),
ask('Three out of twelve parcels fail. What percentage fail?','25%','0.25%','4%','3 / 12 × 100 = 25%.')),
lesson('Cực trị và vị trí đồng hạng','Minimum · maximum · ties · range',[
 'Với mảng không rỗng, khởi tạo High và Low bằng phần tử đầu, hai vị trí bằng 1. Duyệt từ phần tử thứ 2 vì phần tử đầu đã được xử lý.',
 'Cập nhật giá trị và vị trí cùng nhau khi phát hiện kỷ lục mới. Dùng > và < để giữ lần đầu. Dùng >= hoặc <= để thay cả khi bằng nhau, giữ lần cuối.',
 'Khoảng biến thiên là High - Low. Để liệt kê tất cả vị trí đạt cực đại, tìm High trước rồi duyệt lần nữa và kiểm tra A[I] = High.'
],'Khởi tạo cực đại bằng 0 cho dãy toàn số âm sẽ giữ một giá trị chưa từng xuất hiện.',
'extreme',
ask('Which initial value for High works for any non-empty array A[1:N]?','A[1]','0','1','Phần tử đầu chắc chắn tồn tại, kể cả khi mọi số đều âm.'),
ask('Scan A[1:N] from left to right. High stores the largest value so far. Which test should update its position to keep the LAST occurrence?','A[I] >= High','A[I] > High','A[I] < High','Cập nhật cả khi bằng nhau để lấy vị trí sau cùng.'),
ask('The highest value is −3 and the lowest is −11. What is the range?','8','−8','−14','Lấy -3 trừ -11 được 8.')),
lesson('Sắp xếp nổi bọt','Bubble sort · ascending · swap',[
 'Để sắp xếp tăng dần, duyệt từ trái sang phải và so sánh hai phần tử kề nhau A[I] và A[I + 1]. Nếu phần tử trái lớn hơn, đổi chỗ bằng biến tạm.',
 'Sau một lượt, phần tử lớn nhất trong đoạn vừa xét đã về cuối đoạn. Lượt sau có thể bỏ qua phần đuôi đã đúng. Với N phần tử, tối đa N - 1 lượt như vậy là đủ.',
 'Muốn sắp giảm dần, đổi dấu so sánh. Có thể dừng sớm nếu một lượt đầy đủ không hề đổi chỗ.'
],'Nếu gán A[I] ← A[I + 1] ngay mà chưa lưu số cũ, cả hai ô có thể trở thành cùng một giá trị.',
'bubble',
ask('After one complete left-to-right ascending bubble pass over [4, 1, 3, 2], which value is last?','4','1','3','4 lần lượt đổi chỗ với 1, 3, 2.'),
ask('In a first pass comparing A[I] with A[I+1] in A[1:6], what is the last safe I?','5','6','4','Khi I = 5, phần tử bên phải là A[6].'),
ask('Which observation allows an ascending bubble sort to stop early?','A complete pass makes no swaps','One adjacent pair is in order','The first value is positive','Không có cặp kề sai thứ tự sau cả lượt thì dãy đã được sắp.')),
lesson('Tìm kiếm tuyến tính','Linear search · flag · early exit',[
 'Tìm tuyến tính kiểm tra lần lượt các phần tử. Dữ liệu có thể chưa được sắp xếp. Bắt đầu tại I = 1 và đặt Found ← FALSE.',
 'Lặp khi I <= N AND NOT Found. Nếu khớp, bật cờ và giữ I. Nếu chưa khớp, tăng I. Lúc thoát, chỉ đọc A[I] khi Found đúng.',
 'Nếu mã nằm ngay đầu thì cần một lần so sánh. Nếu mã ở cuối hoặc không tồn tại thì phải kiểm tra cả N phần tử. Chỉ báo không tìm thấy sau khi kết thúc.'
],'Nếu tăng I sau cả lần khớp, chỉ số trả về sẽ bị lệch một vị trí. Đặt lệnh tăng trong nhánh ELSE.',
'linear',
ask('Which search works directly on an unsorted array?','Linear search','Standard binary search','Checking the middle once','Tìm tuyến tính không cần dữ liệu đã sắp xếp.'),
ask('Find the first 7 in [6, 7, 1, 7] starting at index 1. What index is returned?','2','4','7','Dừng tại lần khớp đầu tiên ở ô 2.'),
ask('A full unsuccessful search of A[1:6] increments I after each mismatch. What is I on exit?','7','6','0','Sau khi kiểm tra ô 6, I tăng lên 7. Không được đọc A[7].')),
lesson('Mảng song song và mã trùng','Parallel arrays · first match · all matches',[
 'Hai mảng song song lưu các thuộc tính của cùng đối tượng tại cùng một chỉ số. Khi Book[I] khớp, đọc Shelf[I] để biết kệ của bản đó.',
 'Ví dụ, khi Book = [9, 17, 2] và Shelf = [1, 8, 3], mã 17 nằm ở vị trí 2. Kệ cần báo là 8 vì Shelf[2] = 8.',
 'Nếu cần số bản sao, phải duyệt hết mảng. Đặt Copies ← 0. Chỉ lưu First khi gặp lần khớp đầu. Mỗi lần khớp đều tăng Copies.',
 'Chỉ dùng Shelf[First] khi đã thấy mã. Nếu sắp xếp lại, phải đổi chỗ cả các phần tử tương ứng để giữ liên kết.'
],'Tìm một bản đầu tiên cho phép dừng sớm. Muốn đếm đủ, phải kiểm tra cả phần tử cuối và các bản không nằm cạnh nhau.',
trace(`Copies ← 0
FOR I ← 1 TO 4
    IF Book[I] = 17 THEN
        IF Copies = 0 THEN
            First ← I
        ENDIF
        Copies ← Copies + 1
    ENDIF
NEXT I
IF Copies > 0 THEN
    OUTPUT Shelf[First], Copies
ENDIF`,
 [1,'Book = [9, 17, 2, 17] · Shelf = [1, 8, 3, 5]','Cần biết kệ đầu và số lượng sách có mã 17.'],
 [3,'I = 1 · Copies = 0','Mã 9 không khớp.'],
 [5,'I = 2 · First = 2','Đây là lần đầu khớp.'],
 [7,'Copies = 1','Tiếp tục kiểm tra các ô còn lại.'],
 [3,'I = 3 · Copies = 1','Mã 2 không khớp.'],
 [7,'I = 4 · Copies = 2','Đã có một bản nên không đổi First.'],
 [11,'OUTPUT 8, 2','Shelf[2] bằng 8. Tổng cộng có 2 bản.']),
ask('Book = [9, 17, 2] and Shelf = [1, 8, 3] start at index 1. Which shelf holds code 17?','8','2','17','Mã 17 ở ô 2 nên đọc Shelf[2].'),
ask('How do you count every copy of a code in an unsorted array?','Visit every element','Stop at the first match','Check only adjacent duplicates','Mã trùng có thể ở bất kì vị trí nào.'),
ask('When swapping Book[1] and Book[2], how do you keep each shelf linked?','Also swap Shelf[1] and Shelf[2]','Sort Shelf independently','Leave Shelf unchanged','Phải di chuyển mọi thuộc tính của cùng một bản ghi cùng nhau.')),
lesson('Tìm nhị phân trên dãy tăng','Binary search · ascending order',[
 'Điều kiện trước khi tìm là mảng đã sắp xếp. Với dãy tăng, khởi tạo Left ← 1 và Right ← N. Cả hai đầu đều còn là ứng viên.',
 'Mid ← DIV(Left + Right, 2) là chỉ số giữa. So sánh Target với A[Mid]. Nếu Target lớn hơn, đặt Left ← Mid + 1. Nếu nhỏ hơn, đặt Right ← Mid - 1.',
 'Mỗi lần không khớp, bỏ ô Mid cùng các ô ở phía chắc chắn không chứa đáp án. Tiếp tục khi Left <= Right và chưa khớp. Khi Left > Right, đoạn đã rỗng. Nếu có nhiều mã giống nhau, kết quả có thể là bất kỳ lần khớp nào.'
],'Left < Right bỏ sót ô cuối khi hai biên bằng nhau. So sánh với Mid thay vì A[Mid] sẽ nhầm chỉ số với dữ liệu.',
'ascending',
ask('What must be true before using ordinary binary search?','The array is sorted in a known order','The length is odd','Every value is positive','Chỉ có thể loại nửa dãy khi biết thứ tự.'),
ask('Left = 3 and Right = 8. What is DIV(Left + Right, 2)?','5','6','5.5','Thương nguyên của 11 chia 2 là 5.'),
ask('In an ascending array Target > A[Mid]. Which update is correct?','Left ← Mid + 1','Right ← Mid - 1','Left ← Mid','Các ô từ Left đến Mid đều nhỏ hơn Target.')),
lesson('Đảo chiều tìm kiếm','Binary search · descending order',[
 'Trên dãy giảm dần, giá trị lớn hơn nằm bên trái. Chỉ số vẫn tăng từ trái sang phải. Công thức tính Mid giữ nguyên.',
 'Khi Target > A[Mid], thu hẹp biên phải xuống Mid - 1. Khi Target < A[Mid], đưa biên trái lên Mid + 1. Bằng nhau thì dừng.',
 'Khi không tìm thấy, dùng cờ Found để báo kết quả đúng một lần. Với 8 phần tử, tìm nhị phân cần xét tối đa 4 ô giữa. Tìm tuần tự có thể cần xét cả 8 ô.'
],'Không đảo cận đầu thành Left = N và Right = 1. Chỉ đảo hướng loại nửa mảng theo giá trị đang xét.',
'descending',
ask('The array is descending. Target = 87 and A[Mid] = 64. Which half remains possible?','Left of Mid','Right of Mid','Neither half','Mã lớn hơn nằm bên trái.'),
ask('In a descending array, Target < A[Mid]. Which update keeps every possible match and excludes Mid?','Left ← Mid + 1','Right ← Mid - 1','Left ← Mid','Loại Mid và các giá trị lớn hơn ở bên trái.'),
ask('Which condition represents an empty inclusive search interval?','Left > Right','Left = Right','Left < Right','Hai biên bằng nhau vẫn còn một ô phải kiểm tra.')),
lesson('Mảng 2D và tổng từng hàng','Two-dimensional arrays · rows · nested loops',[
 'DECLARE Mark : ARRAY[1:2, 1:3] OF INTEGER tạo 2 hàng và 3 cột, tổng cộng 6 ô. Với quy ước Mark[Student, Subject], hàng xác định học sinh, cột xác định môn.',
 'Số ô bằng số hàng nhân số cột. Ví dụ Mark[2, 3] là điểm môn thứ ba của học sinh thứ hai. Mark[3, 2] nằm ngoài bảng 2 hàng này.',
 'Để đọc hoặc ghi từng ô, lồng hai vòng. Cố định hàng R ở vòng ngoài, cho cột C thay đổi từ 1 đến số môn ở vòng trong. Ví dụ INPUT Mark[R, C] ghi đúng một điểm.',
 'Tính tổng riêng từng học sinh bằng cách đặt Total ← 0 ngay sau khi vào mỗi hàng. Chia cho số môn sau vòng trong. Nếu đề yêu cầu xếp loại theo điểm làm tròn, hãy làm tròn trước khi so ngưỡng.'
],'Đặt lại Total ở trong vòng cột sẽ chỉ giữ điểm cuối. Đặt ngoài cả hai vòng sẽ cộng dồn sang học sinh tiếp theo.',
'rows',
ask('Mark[1:4, 1:3] stores one row per student. How many marks can it hold?','12','7','4','Có 4 hàng và mỗi hàng có 3 cột.'),
ask('Mark[Student, Subject] uses indices starting at 1. Which cell stores the mark for student 2 in subject 3?','Mark[2, 3]','Mark[3, 2]','Mark[2, 2]','Học sinh xác định hàng và môn xác định cột.'),
ask('An outer loop visits rows. Its inner loop visits columns. Where should Total be reset to sum each row separately?','Inside the row loop before the column loop','Before both loops only','Inside each column iteration','Mỗi học sinh cần một lần khởi tạo trước khi cộng các môn.')),
lesson('Tổng từng cột và thống kê','Column totals · thresholds · nested loops',[
 'Đọc ý nghĩa từng chiều trước khi chọn vòng ngoài. Với Score[Round, Team], nếu cần báo cáo theo đội thì cố định cột Team ở vòng ngoài và thay đổi hàng Round ở vòng trong.',
 'Đặt Total về 0 cho từng đội. Cộng Score[R, T] qua mọi vòng, sau đó xét ngưỡng một lần cho cả đội. Khởi tạo Qualified một lần trước cả hai vòng.',
 'In tổng của mỗi đội trong vòng ngoài. In thống kê chung sau khi duyệt hết các đội. Thử bảng có số hàng khác số cột để phát hiện việc đảo hai chiều.'
],'Thứ tự vòng lặp có thể thay đổi theo yêu cầu. Thứ tự chỉ số trong Score[R, T] vẫn theo khai báo của bảng.',
'columns',
ask('Score[1:2, 1:4] stores one team per column. How many team totals are required?','4','2','8','Mỗi cột ứng với một đội.'),
ask('To total one team in Score[Round, Team], which index changes inside the inner loop?','Round','Team','Both at once','Giữ nguyên đội và đi xuống từng hàng.'),
ask('The outer loop visits teams and the inner loop visits rounds. Where should Qualified be set to zero to count all qualifying teams?','Before both loops','At the start of every team','Inside the loop over rounds','Biến đếm chung phải giữ giá trị xuyên suốt các đội.'))
]
