// One expression defines the target independently of the student's drawing.
const draw=(n,source,expr,statement)=>({kind:'draw',n,source,expr,statement})
const table=(n,source,expr,statement)=>({kind:'table',n,source,expr,statement})
const write=(n,source,expr,statement)=>({kind:'write',n,source,expr,statement})
export const sets=[
 [draw(2,'expression','A AND B'),
  draw(2,'words','A OR (NOT B)','A is the override switch. B is the fault flag. Turn X on if A is on or B is off, including when both conditions hold.'),
  table(2,'expression','(NOT A) OR B'),
  write(2,'words','A AND (NOT B)','A means the aircraft is ready. B means the runway is blocked. X is 1 exactly when the aircraft is ready and the runway is not blocked.')],
 [draw(2,'expression','A NAND B'),
  draw(2,'expression','(A XOR B) NOR A'),
  table(2,'circuit','(A NAND B) AND B'),
  write(2,'table','A XOR B')],
 [draw(2,'table','(NOT A) AND B'),
  draw(3,'table','(A OR B) AND C'),
  table(3,'words','(A XOR B) AND C','A and B are sensors. C enables the system. X is 1 only when C is on and exactly one sensor is on.'),
  write(3,'circuit','(A OR B) NAND C')],
 [draw(3,'expression','(A XOR B) AND (NOT C)'),
  draw(3,'expression','(A OR B) XOR (B AND C)'),
  table(3,'circuit','(A AND B) OR (NOT C)'),
  write(3,'circuit','(A NOR B) XOR C')],
 [draw(3,'words','(A OR B) AND (NOT C)','A is a badge and B is a pass. C is lockdown. Grant access when at least one credential is present and lockdown is off. Use OR, NOT and AND.'),
  draw(2,'expression','NOT (A OR B)'),
  table(3,'words','A AND (B OR C)','A is power. B and C are switches. The lamp X is on exactly when there is power and at least one switch is on.'),
  write(3,'words','(A XOR B) OR C','Two switches are A and B. Turn X on if exactly one switch is on or if override C is on, including when both conditions hold.')],
 [draw(3,'table','(A AND (NOT B)) OR C'),
  draw(3,'table','(A XOR B) AND C'),
  table(3,'circuit','(A NAND B) XOR (B NOR C)'),
  write(3,'table','(A AND B) OR C')]
]
