// Original revision prompts. Choice keys come first here and are shuffled in the UI.
const q=(prompt,a,b,c,why)=>({prompt,options:[a,b,c],why})
const gap=(prompt,key,why)=>({prompt,key,why})
const unit=(title,focus,notes,example,steps,...questions)=>({title,focus,notes,example,steps,questions})
export const units=[
unit('Fleet records','Tables, records and fields',[
 'A single table stores one type of thing. Give each field a name and a data type. A field is one property, such as a base name.',
 'A record is one row of related values. One aircraft needs one row in Fleet. The header names the fields and does not count as a record.',
 'SELECT lists the fields to display in order. FROM names the source table. The symbol * requests every field.'
],'ID   Base   Trips\nP07  East       4\nP12  West       2\nP03  East       6',[
 'Count the named columns. ID, Base and Trips give three fields.',
 'Count the aircraft below the header. There are three records.',
 'SELECT ID, Trips FROM Fleet returns two columns. The first record gives P07 and 4.'
],
q('A table holds one row per aircraft. What is one complete row called?','Record','Field','Data type','A record groups the values belonging to one aircraft.'),
q('In Fleet(ID, Base, Hours), which item is a field name?','Hours','P07','6.5','Hours is a heading. P07 and 6.5 are stored values.'),
gap('A table has a header and 18 data rows. How many records does it contain?','18','The header is not a data record.'),
q('A club stores one row per member. Which design avoids packing unrelated values into a single field?','MemberID, Name, JoinDate','AllDetails','Member1, Member2, Member3','Separate fields let the club search by name and check the date independently.'),
q('Fleet contains six records. How many rows does SELECT Base FROM Fleet return without a filter?','6','1','Only the distinct bases','SELECT Base chooses one field from every record. Repeated values remain.'),
gap('Complete the query to display only ID and Wing from Fleet.\nSELECT ID, Wing ___ Fleet','FROM','FROM introduces the table name.')),
unit('Data types','Types, validation and keys',[
 'Use text for names and codes such as 007, character for a single symbol and Boolean for a two-state value. Integer stores whole numbers, real stores fractional values and date/time represents calendar or clock data.',
 'Choose one unique, non-empty primary key per record. A stable ID works even when two aircraft share a base or change location.',
 'A presence check rejects missing values. Range, type, length and format checks reject values that break rules. A plausible value can still be incorrect.'
],'ID   Base   Wing  Ready\nP07  East    B    TRUE\nP03  East    A    FALSE',[
 'Base repeats, so it cannot identify a single aircraft. Require a unique ID.',
 'Wing holds a single letter. Ready stores one of two states.',
 'Checking the format of P07 cannot tell whether the operator meant P03.'
],
q('Which field is suitable as a primary key?','A required, unique aircraft ID','A shared base name','A trip count','Each record must be identifiable even when other values repeat.'),
q('Choose a type for a code such as 007 that must keep its leading zeros.','Text','Integer','Real','The digits form a label. Arithmetic is not required.'),
q('A wing is exactly one letter. Ready is either TRUE or FALSE. Which pair fits?','Character and Boolean','Text and real','Boolean and integer','A character is one symbol. Boolean represents a two-state flag.'),
q('Choose the most suitable types for Trips, Hours measured to 0.1, and TakeOffTime.','Integer, real, date/time','Real, integer, text','Boolean, real, character','Count complete trips, preserve fractions of hours and store times as date/time values.'),
q('A valid seat count is 1 to 80 inclusive. Which check rejects 81?','Range check','Presence check','Length check of two digits','81 is present and has two digits. It is outside the allowed range.'),
q('A valid code P03 is entered as P07. Why might it pass validation?','Both values can fit the same format','It has been verified','All valid data is correct','Validation checks rules. Comparing with the source can reveal this transcription error.')),
unit('Filter and sort','SELECT, WHERE and ORDER BY',[
 'Write SELECT, FROM, WHERE and ORDER BY in that order. WHERE tests each row before sorting. Text literals need quotes.',
 'Use >= for at least and > for more than. Try a row exactly on the threshold.',
 'Use ASC for increasing order and DESC for decreasing order. This lab also accepts ASCENDING and DESCENDING. The sort field does not have to be displayed.'
],"SELECT ID, Trips FROM Fleet\nWHERE Trips >= 3\nORDER BY Trips DESC",[
 'Suppose P01, P02 and P03 have 2, 3 and 6 trips respectively.',
 'P02 stays because exactly three trips satisfies >= 3. P01 is removed.',
 'Highest first gives P03 with 6 and P02 with 3. The source table is unchanged.'
],
gap('Fill the missing SQL keyword to show ready planes.\nSELECT ID FROM Fleet ___ Ready = TRUE','WHERE','WHERE specifies which records to include.'),
q('Which condition includes exactly 10 hours as well as larger values?','Hours >= 10','Hours > 10','Hours <= 10','The equality part includes 10.'),
q('ID is text. Which filter matches P07?',"WHERE ID = 'P07'",'WHERE ID = P07','WHERE ID = 7','Surround a text literal with quotes and preserve all characters.'),
gap('Complete the clause that puts the largest value first.\nORDER BY Trips ___','DESC|DESCENDING','Descending order places the greatest value first.'),
q('Trips for K, L and M are 5, 1 and 3. What does SELECT ID FROM Fleet WHERE Trips > 1 ORDER BY Trips ASC return?','M then K','K then M','L then M then K','Remove L. The remaining counts in rising order are 3 and 5.'),
q('Which clause belongs last in a filtered and sorted query?','ORDER BY','FROM','WHERE','Write the sorting instruction after the filter.')),
unit('Combined filters','AND, OR and brackets',[
 'AND requires both conditions to be true. OR accepts either condition, including both at once.',
 'Write each comparison in full. For example, use Base = \'East\' OR Base = \'West\'.',
 'AND binds more tightly than OR. Brackets make it clear which alternatives share a condition.'
],"WHERE Ready = TRUE\n  AND (Base = 'East' OR Base = 'West')",[
 'An East aircraft is ready. Both parts of the AND test pass.',
 'A West aircraft is grounded. Its base matches, but the readiness test fails.',
 'A ready North aircraft fails because neither base test is true.'
],
gap('Both conditions must hold.\nWHERE Trips >= 3 ___ Ready = TRUE','AND','AND requires both predicates.'),
gap("Either wing is acceptable.\nWHERE Wing = 'A' ___ Wing = 'B'",'OR','A single Wing cannot be A and B together.'),
q('Which filter accepts only ready aircraft from East or West?',"(Base = 'East' OR Base = 'West') AND Ready = TRUE","Base = 'East' OR Base = 'West' AND Ready = TRUE","Base = 'East' AND Base = 'West'",'Group both bases so the readiness test applies to both.'),
q('An aircraft has Trips = 2 and Hours = 7. Does Trips > 3 OR Hours > 6 select it?','Yes','No','Only if Trips becomes 3','The hours condition is true, which is sufficient for OR.'),
q('A record satisfies both sides of an OR. How many times does a single SELECT return that record?','Once','Twice','Zero times','The combined condition is evaluated once for each record.'),
q('Which test includes 3 and 6 and every value between them?','Trips >= 3 AND Trips <= 6','Trips > 3 AND Trips < 6','Trips >= 3 OR Trips <= 6','Both bounds must hold. With OR, even 100 would pass.')),
unit('Record counts','COUNT and filtered rows',[
 'COUNT(*) returns how many rows match the filter. This produces one result value even when no records match.',
 'COUNT(Field) counts non-empty values in the SQL sense of non-NULL. A stored number 0 still counts. In Fleet all fields are required.',
 'Decide whether a question asks how many aircraft or how many trips. Only the first is a count of aircraft records.'
],'SELECT COUNT(*) FROM Fleet\nWHERE Trips < 4',[
 'Suppose Trips holds 0, 2, 4 and 7. The condition removes 4 and 7.',
 'Each remaining row contributes one, including the row with zero trips.',
 'COUNT(*) returns 2. Without WHERE the result would be 4.'
],
gap('Complete the function that counts records.\nSELECT ___(*) FROM Fleet','COUNT','COUNT(*) returns the record count.'),
gap('Trips values are 0, 2, 4, 7. What is COUNT(*) WHERE Trips <= 4?','3','0, 2 and 4 all qualify.'),
gap('A filter matches no aircraft. What does COUNT(*) return?','0','There are zero matching records.'),
q('The only Trips values are 0, 1 and 8. What is COUNT(Trips)?','3','2','9','All three are stored numeric values. Zero is present.'),
q('Which query counts ready aircraft?','SELECT COUNT(*) FROM Fleet WHERE Ready = TRUE','SELECT SUM(Trips) FROM Fleet WHERE Ready = TRUE','SELECT Ready FROM Fleet','Filter the records first, then count the matching aircraft.'),
q('Six records match. How many result rows does SELECT COUNT(*) FROM Fleet return with no grouping?','1','6','0','The single result row contains the number 6.')),
unit('Flight totals','SUM and query output',[
 'SUM(Field) adds a numeric field over the selected records. It produces one total, even when several rows contribute.',
 'First mark the records that pass WHERE. Then take values only from the requested column and add each exactly once.',
 'Predict the headings, number of rows and final order before running a query. Test the filter with values on each side of a boundary.'
],'SELECT SUM(Hours) FROM Fleet\nWHERE Ready = TRUE AND Trips >= 4',[
 'Suppose three ready aircraft flew 4, 3 and 6 trips, lasting 6.5, 4 and 8 hours.',
 'The middle aircraft is excluded. Exactly 4 trips qualifies.',
 'Add hours from the first and third records. The result is 14.5.'
],
gap('Which SQL function adds the Hours field?\nSELECT ___(Hours) FROM Fleet','SUM','SUM adds numeric values.'),
gap('Trips contains 3, 5, 5. What is SUM(Trips)?','13','Repeated values from different records still contribute.'),
q('Which field is suitable for SUM?','Hours measured as a real','Base stored as text','Wing stored as a character','Hours is a numeric measure.'),
gap('Hours are 1.5, 4.5 and 6. Ready values are TRUE, FALSE and TRUE. What is SUM(Hours) WHERE Ready = TRUE?','7.5','Only the first and third rows contribute.'),
q('Trips are 1, 2 and 7. What are COUNT(*) and SUM(Trips) in that order?','3 and 10','10 and 3','3 and 7','Three records contribute a total of ten trips.'),
q('Ready aircraft have 4, 5 and 6 trips. A grounded aircraft has 8. What does SELECT SUM(Trips) FROM Fleet WHERE Ready = TRUE AND Trips > 4 return?','11','15','19','The first ready aircraft is at the excluded boundary. The grounded aircraft fails the other condition.')),
unit('Input signals','AND, OR and NOT',[
 'A logic input is either 0 or 1. A truth table lists every possible input combination once. With n independent inputs there are 2ⁿ rows.',
 'NOT has one input and reverses it. AND needs both inputs high. OR needs at least one input high, so two high inputs also work.',
 'A triangle with an output circle denotes NOT. AND has a flat left edge and a rounded right edge. OR has a curved input side.'
],'A = 1, B = 0\nX = A AND (NOT B)',[
 'Start at B. NOT changes its 0 to 1.',
 'The AND gate now receives 1 from A and 1 from NOT B.',
 'X is 1. If B becomes 1, the inverter produces 0 and X becomes 0.'
],
gap('How many inputs does a NOT gate have?','1|ONE','NOT inverts a single bit.'),
gap('A = 0. Find NOT A.','1','NOT flips 0 to 1.'),
q('Which gate requires both inputs to be 1 for output 1?','AND','OR','NOT','AND outputs 1 only for the pair 11.'),
gap('A = 1 and B = 1. Find A OR B.','1','OR includes the case where both inputs are 1.'),
q('Which pair produces 0 at an OR gate?','00','01','11','Neither input is high for 00.'),
{...q('Name the gate shown.','AND','OR','NOT','The flat input side, curved output side and absence of an inversion bubble identify AND.'),symbol:'AND'}),
unit('Inverted outputs','NAND, NOR and XOR',[
 'An output bubble means inversion. NAND is NOT (A AND B). NOR is NOT (A OR B). Both have two inputs.',
 'XOR, also called EOR, outputs 1 when its two inputs differ. Its extra curved line distinguishes it from OR.',
 'Use input 11 to distinguish OR from XOR. OR returns 1 and XOR returns 0.'
],'A B   NAND   NOR   XOR\n0 0     1     1     0\n0 1     1     0     1\n1 0     1     0     1\n1 1     0     0     0',[
 'For 00 the AND and OR outputs are both 0. Inverting each gives 1.',
 'For 01 and 10, the inputs differ. XOR gives 1 and NOR gives 0.',
 'For 11, NAND, NOR and XOR all output 0 for different reasons.'
],
{...q('Identify this gate.','NAND','NOR','AND','The AND shape has an inversion circle on its output.'),symbol:'NAND'},
{...q('Which gate is represented by this symbol?','NOR','OR','XOR','The curved OR shape ends with an inversion circle.'),symbol:'NOR'},
{...q('Which gate has this extra curve at the input?','XOR','OR','NOR','XOR is also called EOR.'),symbol:'XOR'},
gap('Find 1 NAND 1.','0','AND gives 1. Invert it to get 0.'),
gap('Find 0 NOR 0.','1','OR gives 0. Invert it to get 1.'),
q('A lamp is on when exactly one of two switches is on. Choose a gate.','XOR','OR','NAND','XOR rejects both 00 and 11.')),
unit('Truth tables','Enumerate and trace',[
 'List rows in binary counting order. For A, B, C use 000, 001, 010, 011, 100, 101, 110 and 111.',
 'Work from the input side. Label intermediate results so the same output can feed more than one gate.',
 'Finish one row at a time. Test all rows before deciding two expressions are equivalent.'
],'X = (A OR B) AND C\nA B C   A OR B   X\n0 1 0      1     ?\n0 1 1      1     ?',[
 'A OR B gives 1 in both rows.',
 'C is 0 in the first row. The final AND outputs 0.',
 'C becomes 1 in the second row. Both inputs to AND are 1, so X is 1.'
],
gap('How many rows are required for three independent binary inputs?','8','There are 2 × 2 × 2 input combinations.'),
gap('Which three-bit pattern follows 011 in binary order?','100','Add 1 to 011. Both trailing ones carry.'),
gap('For A = 0, B = 1 and C = 0, find (A OR B) AND C.','0','The OR gives 1 but C is 0.'),
gap('Write the four output bits for A AND B in row order 00, 01, 10, 11. Use no spaces.','0001','Only the last row makes both inputs high.'),
q('Which gate outputs 1, 0, 0, 0 for 00, 01, 10, 11?','NOR','NAND','XOR','Only the input pair 00 makes OR false.'),
q('Two circuits match for seven of the eight possible input rows. Are they equivalent?','No','Yes','Only if they have the same size','One different output disproves equivalence.')),
unit('Read a circuit','Signals and expressions',[
 'Read from left to right. Give each gate a temporary name, then replace the names with their expressions.',
 'Keep brackets around an intermediate signal when it becomes an input to a different gate. NOT applies only to its operand.',
 'A junction lets one output feed several destinations. Never join two output pins as one signal.'
],'P = A XOR B\nQ = NOT C\nX = P AND Q',[
 'The first gate produces A XOR B. The second gate inverts C.',
 'Feed both intermediate signals to AND. X = (A XOR B) AND (NOT C).',
 'For A = 0, B = 1 and C = 0, P and Q both equal 1. The result is 1.'
],
q('P = A AND B. X = P OR C. Which expression preserves the circuit?','(A AND B) OR C','A AND (B OR C)','(A OR B) AND C','Replace P with its complete expression.'),
gap('P = 1 XOR 0 and Q = NOT 1. What is P AND Q?','0','P is 1, Q is 0 and the final AND gives 0.'),
q('Which expression inverts the entire OR output?','NOT (A OR B)','(NOT A) OR B','A OR (NOT B)','Brackets put both inputs inside the inverted operation.'),
q('A signal must feed two different gates. How can you draw it?','Branch the source wire','Join the two gate outputs','Remove one input pin','One signal may drive several inputs. Each input needs just one driver.'),
{...q('Which operation is shown?','NOT','NOR','NAND','The triangle with one input and an output bubble is NOT.'),symbol:'NOT'},
q('P = A OR B. Q = B AND C. Which input is shared?','B','A','C','B supplies one pin of each gate.')),
unit('Design a circuit','Problem statements and gate order',[
 'Map each condition to a labelled input. Note what 1 means. Translate both, either or both, exactly one and not into AND, OR, XOR and NOT.',
 'Use a separate gate for each stated operation. A NOT gate takes one wire. Every other gate in this course takes two. Use up to three external inputs and one output X.',
 'Keep the stated structure. For NOT (A AND B), draw AND followed by NOT if asked to show both operations. The checker also tests the truth table.'
],'A = badge valid, B = staff present\nC = lockdown active\nOpen if A or B is true and lockdown is off.',[
 'Permission is A OR B, including when both inputs are high.',
 'Lockdown must be off. Invert C with a NOT gate.',
 'Connect both signals to AND, then wire that output to X.'
],
q('A = valid ID, B = open hours. Both are required for entry. Which expression fits?','A AND B','A OR B','A XOR B','The output must be 0 whenever either condition fails.'),
q('The alarm sounds if either sensor or both sensors trigger. Which gate fits?','OR','XOR','AND','Both sensors high must also trigger the alarm.'),
q('A = motor requested and B = safety lock active. Which starts the motor only when requested and unlocked?','A AND (NOT B)','(NOT A) AND B','A OR B','The safety signal must be inverted before the AND operation.'),
gap('Using only two-input AND gates, how many are needed for (A AND B) AND C?','2','Combine A and B, then feed that output and C into the second gate.'),
q('For X = (A NAND B) OR C, which gate directly drives X?','OR','NAND','NOT','The outer operation is OR.'),
q('Draw NOT (A OR B) with both operations shown. Which arrangement meets the instruction?','OR followed by NOT','A single NOR','NOT on A before OR','A NOR has the same output, but the instruction requires both operations to be visible.')),
unit('Reverse engineering','From a table to a circuit',[
 'Look for a familiar output pattern. For a two-input table, 0110 in binary row order identifies XOR.',
 'For a more complex table, make a term for each row where X is 1. Keep input letters with value 1 and invert those with value 0. Combine the terms using OR.',
 'When a table alone specifies the target, any circuit matching every row is accepted here. If a statement specifies the gates, keep its structure.'
],'A B   X\n0 0   0\n0 1   1\n1 0   0\n1 1   0',[
 'There is one high row, A = 0 and B = 1.',
 'For A to be 0, NOT A must be 1. B is already 1.',
 'Connect NOT A and B to AND. The expression is (NOT A) AND B.'
],
q('Only row 10 should make X high for inputs A, B. Which expression fits?','A AND (NOT B)','(NOT A) AND B','A OR B','The first input must be high, the second low.'),
q('A, B, C must equal 0, 1, 0 for X to be 1. Which term fits?','((NOT A) AND B) AND (NOT C)','(A AND B) AND C','(A OR B) OR C','Invert each input that must be zero. Require all three conditions.'),
gap('Which single gate gives 0110 for inputs 00, 01, 10, 11?','XOR|EOR','Exactly one input is 1 in the two middle rows.'),
q('Separate terms describe two different rows where X = 1. Which operation combines the terms?','OR','AND','NOT','Either matching row should make the result high.'),
gap('Rows 00 and 11 alone give 1. What four output bits appear in binary input order?','1001','Equal pairs give 1. Different pairs give 0.'),
q('A circuit built from a table fails on input 101 only. What should you check first?','Trace every gate for 101','Delete that row','Change the target output','Locate the first signal that differs from the required logic.'))
]
