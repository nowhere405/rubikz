{
// ===== F2L tap-to-find: colour in the corner + edge you see on the real cube, jump straight to that case =====
// Library cases are in the frame yellow top, slot at front-right (letters D,F,R). The pair is found by two facelets:
// where the corner shows WHITE (its D sticker) and where the edge shows the FRONT colour (its F sticker).
const cs=a=>applyAlg(SOLVED,invertAlg(a));
const at=(x,y,z)=>STK.findIndex(s=>s.p.join()===[x,y,z].join());
const nz=p=>p.filter(v=>v!==0).length;
const isCornerPos=p=>nz(p)===3&&(p[1]===1||p.join()==='1,-1,1');
const isEdgePos=p=>nz(p)===2&&(p[1]===1||p.join()==='1,0,1');
const same=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
function pairAt(st){let c=-1,e=-1;STK.forEach((s,i)=>{const cols=CUBIE[i].map(j=>st[j]);
  if(st[i]==='D'&&same(cols,['D','F','R']))c=i;if(st[i]==='F'&&same(cols,['F','R']))e=i});return [c,e]}
// every way the pair can sit (41 cases x 4 top turns + solved) -> case + the U turn to do first
const MAP={},CARR={},EARR={};
const AUF=['','U','U2',"U'"];
F2L.forEach(([g,a],k)=>AUF.forEach(j=>{const X=applyAlg(cs(a),j);const [c,e]=pairAt(X);const key=c+','+e;
  if(!MAP[key]||(MAP[key].pre&&!j))MAP[key]={k,pre:j?invertAlg(j):''};
  if(!CARR[c]){CARR[c]={};for(const t of CUBIE[c])CARR[c][t]=X[t]}
  if(!EARR[e]){EARR[e]={};for(const t of CUBIE[e])EARR[e][t]=X[t]}}));
{const [c,e]=pairAt(SOLVED);MAP[c+','+e]={solved:true};CARR[c]={};EARR[e]={};for(const t of CUBIE[c])CARR[c][t]=SOLVED[t];for(const t of CUBIE[e])EARR[e][t]=SOLVED[t]}
const DFR_D=STK.findIndex(s=>s.f==='D'&&s.p.join()==='1,-1,1');
// the 4 slots, as colours turned to the front: [front, right, back, left]
const RING=['green','orange','blue','red'];
const SLOTS=[0,1,2,3].map(k=>({F:RING[k],R:RING[(k+1)%4],B:RING[(k+2)%4],L:RING[(k+3)%4]}));
const schOf=k=>({...DEFAULT_SCHEME,...SLOTS[k]});
const nm=c=>STDNAME[c],dot=c=>`<i class="fdot" style="background:${hex(dispRGB(c))}"></i>`;
let slot=0,c=null,e=null;
// unknown places (top layer + the slot) start grey
const unknown=STK.map((s,i)=>CUBIE[i].length>1&&(s.p[1]===1||(s.p[0]===1&&s.p[2]===1&&s.p[1]<=0)));
const V1=new Player($('pkCv1'),true),V2=new Player($('pkCv2'),true);
for(const [V,y] of [[V1,-0.62],[V2,-0.62+Math.PI]]){V.pick=true;V.yaw=y;V.pitch=0.5}
function draw(){const st=SOLVED.slice(),mask=unknown.slice(),mark={};
  if(c!=null){for(const t in CARR[c]){st[t]=CARR[c][t];mask[t]=false}mark[c]='#ffd60a'}
  if(e!=null){for(const t in EARR[e]){st[t]=EARR[e][t];mask[t]=false}mark[e]='#ffd60a'}
  for(const V of [V1,V2]){V.scheme=schOf(slot);V.st=st;V.mask=mask;V.mark=mark;V.resize()}
  $('pkSlots').innerHTML='<span class="mute">ช่องที่จะใส่:</span>'+SLOTS.map((S,k)=>`<button data-k="${k}" aria-pressed="${k===slot}">${dot(S.F)}${dot(S.R)} ${nm(S.F)}-${nm(S.R)}</button>`).join('');
  $('pkCap1').textContent=`ด้านหน้า (${nm(SLOTS[slot].F)} ${nm(SLOTS[slot].R)})`;$('pkCap2').textContent=`ด้านหลัง (${nm(SLOTS[slot].B)} ${nm(SLOTS[slot].L)})`;
  $('pkDown').setAttribute('aria-pressed',c===DFR_D)}
const msg=(h,cls='')=>{$('pkMsg').className=cls;$('pkMsg').innerHTML=h};
function guide(){const F=nm(SLOTS[slot].F);
  if(c==null&&e==null)return msg(`ถือ<b>เหลืองบน</b> ให้ช่องที่จะใส่อยู่<b>ขวาหน้า</b> แล้วแตะตรงที่เห็น<b>สีขาว</b>ของมุม กับตรงที่เห็น<b>สี${F}</b>ของขอบ`);
  if(e==null)return msg(`ดีแล้ว ต่อไปแตะตรงที่เห็น<b>สี${F}</b>ของขอบ (ขอบ${F}-${nm(SLOTS[slot].R)})`);
  if(c==null)return msg(`ดีแล้ว ต่อไปแตะตรงที่เห็น<b>สีขาว</b>ของมุม (ถ้าขาวหันลงล่างในช่อง กดปุ่มด้านล่าง)`)}
// both pieces tapped: show what was found, open it only after "ตกลง" (in case of a mis-tap)
let found=null;
function find(){found=null;$('pkGo').hidden=true;if(c==null||e==null)return guide();const r=MAP[c+','+e];
  if(!r)return msg('ไม่เจอเคสนี้ ลองเช็คว่าแตะถูกด้านไหม','bad');
  if(r.solved)return msg('คู่นี้เข้าที่แล้ว ไม่ต้องทำอะไร','ok');
  found=r;$('pkGo').hidden=false;
  msg(`ตรงกับ <b>F2L #${r.k+1}</b> (${F2LG[F2L[r.k][0]]})<br>เช็คภาพให้ตรงกับลูกจริง แล้วกด <b>ตกลง</b> (ถ้าจิ้มผิด แตะใหม่ได้เลย)`)}
function go(){const r=found;if(!r)return;
  const pre=r.pre?` หมุนหน้าบน <span style="${chipStyle(r.pre)}" class="pkchip">${mv(r.pre)}</span> ก่อน แล้วเล่นสูตร`:'';
  msg(`เปิด <b>F2L #${r.k+1}</b> แล้ว${pre}`,'ok');$('pkGo').hidden=true;
  window.refOpen?.('f'+r.k,{pre:r.pre,sch:schOf(slot)});
  if(innerWidth<820)setTimeout(()=>$('r_playCard').scrollIntoView({behavior:'smooth',block:'start'}),120)}
function tap(si){if(si<0)return;const p=STK[si].p;
  if(isCornerPos(p))c=si;else if(isEdgePos(p))e=si;
  else return msg(CUBIE[si].length===1?'นั่นคือเซ็นเตอร์ แตะมุมหรือขอบในชั้นบน (สีเทา) หรือในช่องขวาหน้า':'ชิ้นนี้อยู่ชั้นล่าง แตะได้เฉพาะชิ้นสีเทา (ชั้นบนกับช่องขวาหน้า)','bad');
  draw();find()}
for(const V of [V1,V2])V.cv.addEventListener('click',ev=>{const r=V.cv.getBoundingClientRect();tap(V.hitAt(ev.clientX-r.left,ev.clientY-r.top))});
$('pkSlots').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;slot=+b.dataset.k;draw();find()});
$('pkDown').addEventListener('click',()=>{c=DFR_D;draw();find()});
$('pkGo').addEventListener('click',go);
$('pkReset').addEventListener('click',()=>{c=e=null;draw();find()});
window.addEventListener('rk-colours',()=>draw());
new ResizeObserver(()=>{for(const V of [V1,V2])V.resize()}).observe($('pkCv1'));
draw();guide();
window.rkPickTap=tap; // used by tests
}
