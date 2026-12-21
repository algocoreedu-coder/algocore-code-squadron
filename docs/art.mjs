// Procedural pixel scenery and original sprites, rendered on a low-resolution grid.
function random(seed=842){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
function kit(c){
  const box=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))}
  function poly(k,...pts){
    c.fillStyle=k;c.beginPath()
    for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
    c.closePath();c.fill()
  }
  function disk(x,y,r,k){
    for(let i=-r;i<=r;i++){let dx=Math.round(Math.sqrt(r*r-i*i));box(x-dx,y+i,2*dx+1,1,k)}
  }
  return {box,poly,disk}
}
function gradient(c,a,b,colors){
  const g=c.createLinearGradient(0,a,0,b)
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
  return g
}
export function panorama(canvas,seed=54){
  const w=canvas.width=700,h=canvas.height=216,c=canvas.getContext('2d'),{box,poly,disk}=kit(c),rng=random(seed)
  c.imageSmoothingEnabled=false
  box(0,0,w,h,gradient(c,0,161,['#2154a3','#479be0','#79cde9','#ffe1ba','#ffae80']))
  const sun=528
  disk(sun,88,58,'#ffde9a44');disk(sun,88,48,'#ffdf9b80');disk(sun,88,40,'#fff7c7')
  for(let i=0;i<100;i++){
    let x=rng()*w,y=25+rng()*95
    box(x,y,3+rng()*24,1,'#fffce54d')
  }
  function cloud(x,y,s){
    const puffs=Array.from({length:18},()=>[Math.round(x+(rng()-.5)*s*3.5),Math.round(y-rng()*s*.27),Math.round(s*(.2+rng()*.54))])
    for(const [dy,col] of [[-2,'#fff3d8'],[1,'#ffd9bd'],[5,'#e5bbbc'],[10,'#aaaccf']]){
      c.save();c.beginPath();c.rect(0,0,w,y+dy*.3);c.clip()
      for(const [px,py,r] of puffs)disk(px,py+dy,r,col)
      c.restore()
    }
  }
  cloud(637,58,27);cloud(698,86,38);cloud(339,87,29);cloud(436,111,9);cloud(586,113,11);cloud(522,118,5)
  for(let j=0;j<3;j++){
    const base=149+j*7
    for(let i=0;i<38;i++){
      const x=rng()*w,d=24+rng()*34,y=base-6-rng()*(18+j*7+Math.abs(x-sun)*.07)
      poly(['#c094ac','#847fab','#4d6396'][j],x-d,base,x-d*.37,y+6,x,y,x+d*.47,y+8,x+d,base)
      poly(['#e3a6a4','#b384a3','#7376a7'][j],x-d,base,x,y,x-d*.22,y+12,x+3,y+10,x-7,base)
    }
    box(0,base,w,17,['#c094ac','#847fab','#4d6396'][j])
  }
  box(0,158,w,60,gradient(c,158,216,['#f08987','#6f92b4','#256396','#0b3762']))
  for(let i=0;i<1050;i++){
    const x=rng()*w,y=158+rng()*59,d=Math.abs(x-sun)
    box(x,y,1+rng()*15,1,d<rng()*(20+(y-158)*1.32)?'#ffd08a':'#9ddddd59')
  }
  for(const [x,y,b,cl] of [[682,178,115,'#354675'],[324,187,152,'#263961'],[702,205,96,'#172943'],[352,218,122,'#122944']]){
    poly(cl,x-b,y,x-b*.85,y-6,x-b*.5,y-8,x-b*.47,y-18,x-b*.36,y-20,x-b*.24,y-34,x-b*.1,y-35,x,y-52,x+b,y-4,x+b,y)
    for(let i=0;i<42;i++){
      const k=rng(),u=x-b*k,v=y-(1-k)*31,r=1+Math.round(rng()*5)
      poly(cl,u-r,v+3,u,v-r*3,u+r,v+3)
    }
    box(x-b,y,2*b,1,'#72b9d5')
  }
  // Radio tower on the headland.
  poly('#162b50',642,181,648,133,654,181)
  for(let i=0;i<5;i++)box(641+i,153-i*4,14-i*2,2,'#1c3156')
  box(647,125,1,23,'#192f55');box(646,124,3,2,'#ff825f')
  function jet(x,y,k,alpha=1){
    c.save();c.translate(x,y);c.rotate(-.28);c.scale(k,k);c.globalAlpha=alpha
    const ink='#101f42',shadow='#40547a',mid='#819dc4',metal='#c6e6f9',hi='#f7ffff',red='#ff472b',gold='#ffac44'
    for(const z of [-6,7]){
      poly('#ffffec66',-350,z+13,-87,z-3,-73,z+4,-300,z+18)
      poly('#feffffab',-280,z+9,-77,z,-78,z+3)
      poly('#fb4e37',-146,z+4,-77,z-6,-76,z+7)
      poly('#ffb02b',-120,z+2,-77,z-4,-76,z+6)
      poly('#fff5a5',-103,z+2,-76,z-2,-76,z+4)
    }
    poly(ink,-63,-8,-79,-67,-65,-68,13,-12,25,-9)
    poly(mid,-58,-8,-76,-65,-66,-65,6,-11)
    poly(metal,-66,-64,9,-13,0,-12,-65,-52)
    poly(red,-76,-65,-66,-65,-57,-58,-73,-53)
    poly(shadow,-57,-33,-28,-15,-51,-15)
    poly(ink,-86,-6,-97,-41,-84,-42,-51,-12,-20,-12,-9,-19,28,-18,39,-24,61,-20,77,-13,111,-4,117,0,88,7,58,11,27,12,0,19,-65,17,-87,11)
    poly(mid,-85,-5,-94,-39,-84,-39,-56,-10,15,-13,54,-20,80,-10,110,-2,68,6,-29,11,-75,11)
    poly(hi,-64,-4,-14,-15,54,-18,78,-11,111,-2,72,1,-30,4)
    poly(shadow,-82,4,-10,3,70,2,108,-1,87,5,34,10,-52,14,-83,10)
    poly(ink,8,-11,28,-21,40,-24,58,-21,73,-13,61,-9)
    poly('#13749a',19,-13,32,-20,42,-22,58,-19,67,-14,50,-12)
    poly('#59e8ff',32,-19,41,-22,56,-19,64,-15,41,-18)
    poly(ink,40,-22,46,-21,53,-12,50,-12)
    poly(red,-92,-37,-84,-39,-66,-22,-88,-21)
    poly(hi,-87,-20,-66,-21,-61,-16,-86,-14)
    poly(ink,-88,2,-87,-7,-58,-9,-24,-6,-31,3)
    for(let i=0;i<3;i++)box(-83+i*4,-5,2,5,'#849abe')
    poly(ink,-27,0,48,-1,32,13,-62,64,-81,64,-56,15,-75,13,-74,4)
    poly(mid,-22,1,38,1,11,19,-61,61,-77,61,-51,11,-68,10,-68,5)
    poly(metal,-15,3,38,1,13,16,-59,57,-66,57,-33,13)
    poly(hi,26,2,42,1,12,19,-62,61,-51,50)
    poly(red,-68,43,-39,43,-60,59,-76,60)
    poly(shadow,-37,16,2,11,-32,34,-53,38)
    poly(hi,-47,9,-15,6,-27,11,-54,14)
    poly(ink,-75,13,-99,24,-97,29,-56,22,-39,10)
    poly(mid,-74,14,-96,25,-91,26,-56,20,-46,13)
    poly('#ff5633',-55,-5,-11,-9,10,-7,-20,-5)
    poly('#ffc35a',69,-10,84,-7,72,-6)
    box(1,-4,11,2,shadow)
    c.restore()
  }
  jet(352,43,.18,.68);jet(624,104,.24,.85);jet(497,92,1.05)
}
const sprites={
 pilot:['       w       ','       w       ','      cwc      ','      wsw      ','   a  wsw  a   ','   w wbsbw w   ','  cw wbsbw wc  ','  wwwbwswbwww  ',' wwwwccwccwwww ','awwccwwcwwccwwa','ccbbwwwwwwwbbcc','b  bacwcwcab  b','    bbwcwbb    ','     o   o     ','     y   y     '],
 armour:['  bb       bb  ',' bwwb  b  bwwb ',' bbmbbmbmbbmbb ','bbommmmmmmmmobb','bbbyyboyobyybbb',' bbbbmwwwmbbbb ',' b bbbwwwbbb b ','    bboyobb    ','      byb      '],
 dart:['  a  a  a  ','  a  o  a  ',' baborobab ',' babyyybab ','awbbbybbbwa','    byb    ','    bob    ','     w     ','     a     '],
 enemy:['r         r','rr   s   rr',' rw rrr wr ',' roorrooor ','  rrbybrr  ','  bbayabb  ',' r  bab  r ','     b     '],
 boss:['     r       r     ','    rwrr   rrwr    ','   rrborrrrrrobrr  ',' rrrbbooomoobb brrr ','rowwrobmtttmborwwor','rrrbboomtytmoobbrrr',' bbrooobmmmboo orbb ','  br  rbyyybr  rb  ','  ro   rryrr   or  ','  b     ror     b  '],
 drop:['  ggg  ',' gwwwg ','gggwggg','gwwwwwg','gggwggg',' gwwwg ','  ggg  '],
 bread:['  ggggggg ',' ghhghhghg','ghhhghhghg','ghhhhhhhhg',' ghhhhhhg ',' gffffffg ',' gggggggg '],
 rice:['    gg   ','   ghhg  ','   ghhg  ','  gggggg ','  ghhhhg ',' ghhffhhg',' ghhffhhg',' gggggggg'],
 cold:['   ggg   ','   ghg   ','   ghg g ','   gfg   ','   gfg g ','  ghfhg  ','  gfffg  ','   ggg   '],
 race:['ggg  ggg ','ghhggghhg','ghhggghhg','ggg  ggg ','g        ','g        ','g        ','g        '],
 ticket:['ggggggggg','ghhhghhhg',' ghhghhg ',' ghhghhg ','ghhhghhhg','ggggggggg'],
 class:['    gg    ','  gghhgg  ','gghhhhhhgg','  gghhgg g','  ghhhhg g','  gggggg g','         g']
}
const cols={w:'#e6fdff',c:'#52c1e4',s:'#0587b8',a:'#ff7946',r:'#f0563b',b:'#15213f',y:'#fff279',o:'#ff9849',m:'#8f5cd9',t:'#ffd5db',g:'#27d9a1',h:'#fbfdff',f:'#524164'}
export function sprite(c,name,x,y,px,accent){
  const lines=sprites[name]
  const left=Math.round(x-lines[0].length*px/2),top=Math.round(y-lines.length*px/2)
  for(const [i,l] of lines.entries())for(let j=0;j<l.length;j++)if(l[j]!==' '){
    c.fillStyle=(l[j]==='g'||((name==='boss'||name==='enemy')&&l[j]==='r'))&&accent?accent:cols[l[j]]
    c.fillRect(left+j*px,top+i*px,px,px)
  }
}
export function sea(seed){
  const a=document.createElement('canvas');a.width=240;a.height=360
  const c=a.getContext('2d'),rng=random(seed*75+412),{box,disk}=kit(c)
  box(0,0,240,360,['#104e79','#12647e','#184876','#203c6a','#332964','#134a65'][seed])
  for(let i=0;i<1400;i++)box(rng()*240,rng()*360,1+rng()*5,1,i%2?'#78e2ff20':'#01102c1d')
  for(let j=0;j<6;j++){
    const x=j%2?-5+rng()*35:249-rng()*35,y=rng()*360
    const points=Array.from({length:9},()=>[Math.round(x+30*rng()-15),Math.round(y+34*rng()-12),Math.floor(7+rng()*16)])
    for(let [r,k] of [[8,'#2b90a3'],[5,'#64b2bd'],[3,'#efd5a0'],[1,'#237662'],[0,'#289078'],[-3,'#49a66f']]){
      for(let [u,v,d] of points)for(let off of [-360,0,360])disk(u,v+off,d+r,k)
    }
    for(let [u,v] of points){disk(u,v,4,'#155974');disk(u-1,v-2,3,'#347258');box(u-2,v-4,2,2,'#a5cb6f')}
  }
  return a
}
