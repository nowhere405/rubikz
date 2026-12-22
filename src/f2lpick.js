{
// ===== F2L tap-to-find: colour in the corner + edge you see on the real cube, jump straight to that case =====
// Library cases are in the frame yellow top, slot at front-right (letters D,F,R). The pair is found by two facelets:
// where the corner shows WHITE (its D sticker) and where the edge shows the FRONT colour (its F sticker).
const cs=a=>applyAlg(SOLVED,invertAlg(a));
const at=(x,y,z)=>STK.findIndex(s=>s.p.join()===[x,y,z].join());
const nz=p=>p.filter(v=>v!==0).length;
const isCornerPos=p=>nz(p)===3;
const isEdgePos=p=>nz(p)===2&&p[1]>=0; // the bottom edges are the white cross
const same=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
function pairAt(st){let c=-1,e=-1;STK.forEach((s,i)=>{const cols=CUBIE[i].map(j=>st[j]);
  if(st[i]==='D'&&same(cols,['D','F','R']))c=i;if(st[i]==='F'&&same(cols,['F','R']))e=i});return [c,e]}
// every way the pair can sit (41 cases x 4 top turns + solved) -> case + the U turn to do first
const MAP={},CARR={},EARR={};
const AUF=['','U','U2',"U'"];
F2L.forEach(([g,a],k)=>AUF.forEach(j=>{const X=applyAlg(cs(a),j);const [c,e]=pairAt(X);const key=c+','+e;
  if(!MAP[key]||(MAP[key].pre&&!j))MAP[key]={k,pre:j?invertAlg(j):''}}));
{const [c,e]=pairAt(SOLVED);MAP[c+','+e]={solved:true};
  // colours of the corner / edge for every place and twist it can have
  const seen=[SOLVED];const note=st=>{const [c,e]=pairAt(st);let n=false;if(!CARR[c]){n=true;CARR[c]={};for(const t of CUBIE[c])CARR[c][t]=st[t]}if(!EARR[e]){n=true;EARR[e]={};for(const t of CUBIE[e])EARR[e][t]=st[t]}return n};
  note(SOLVED);for(let q=0;q<seen.length;q++)for(const f of 'URFDLB'){const s=applyMove(seen[q],f);if(note(s))seen.push(s)}}
// --- a piece stuck in another slot: take it out first. Each move triple lifts one slot and leaves the cross and the other slots alone
const OUT=[[1,1,["R _ R'","F' _ F"]],[1,-1,["R' _ R","B _ B'"]],[-1,-1,["L _ L'","B' _ B"]],[-1,1,["L' _ L","F _ F'"]]]; // x,z of the slot: FR RB BL LF
const slotIdx=i=>i==null||STK[i].p[1]===1?-1:OUT.findIndex(o=>o[0]===STK[i].p[0]&&o[1]===STK[i].p[2]);
const PULL={};
const cost=x=>tokens(x).reduce((a,m)=>a+(m[0]==='B'?1.6:m[0]==='L'?1.2:1),0);
function pull(c,e){const key=c+','+e;if(key in PULL)return PULL[key];
  const follow=(i,x)=>{for(const t of tokens(x)){const m=parseMove(t);i=permFor(m.base,m.amt)[i]}return i};
  let best=null;const go=(c,e,done,n)=>{const r=MAP[c+','+e];
    if(r&&!r.solved&&done){const w=cost(done+' '+r.pre+' '+F2L[r.k][1]);if(!best||w<best.w)best={w,k:r.k,pre:r.pre,pull:done};return}
    if(!n)return;for(const s of new Set([slotIdx(c),slotIdx(e)]))if(s>0)for(const u of AUF)for(const t of OUT[s][2])for(const v of ['U',"U'",'U2']){
      const x=(u+' '+t.replace('_',v)).trim();go(follow(c,x),follow(e,x),(done+' '+x).trim(),n-1)}};
  go(c,e,'',2);return PULL[key]=best}
// --- keyhole: one piece is home, the other is on top, and slot s is still empty. D brings the hole and the empty slot together,
// three moves drop the piece in, D goes back. Only the empty slot may change. The corner goes in at slot s, the edge at the target slot.
const HOME=pairAt(SOLVED),KEY={};
function keyhole(c,e,s){const key=c+','+e+','+s;if(key in KEY)return KEY[key];
  const edgeHome=e===HOME[1]&&STK[c].p[1]===1,cornerHome=c===HOME[0]&&STK[e].p[1]===1;if(!edgeHome&&!cornerHome)return KEY[key]=null;
  const inS=i=>STK[i].p[1]<1&&STK[i].p[0]===OUT[s][0]&&STK[i].p[2]===OUT[s][1];
  let best=null;
  for(const d of ['D',"D'",'D2'])for(const u of AUF)for(const t of OUT[edgeHome?s:0][2])for(const v of ['U',"U'",'U2']){
    const back=invertAlg(d),mid=(u+' '+t.replace('_',v)).trim(),alg=`${d} ${mid} ${back}`,w=cost(alg);if(best&&w>=best.w)continue;
    let to=STK.map((_,i)=>i);for(const x of tokens(alg)){const m=parseMove(x),q=permFor(m.base,m.amt);to=to.map(i=>q[i])}
    if(to[c]!==HOME[0]||to[e]!==HOME[1]||STK.some((q,i)=>q.p[1]<1&&!(q.p[0]===1&&q.p[2]===1)&&!inS(i)&&to[i]!==i))continue;
    best={w,alg,kh:[[d,'ยืมช่อง'],[mid,edgeHome?'ใส่มุม':'ใส่ขอบ'],[back,'คืนที่']]}}
  return KEY[key]=best}
const DOWN=OUT.map(([x,z])=>STK.findIndex(s=>s.f==='D'&&s.p.join()===[x,-1,z].join())); // white facing down in each slot
// the 4 slots, as colours turned to the front: [front, right, back, left]
const RING=['green','orange','blue','red'];
const SLOTS=[0,1,2,3].map(k=>({F:RING[k],R:RING[(k+1)%4],B:RING[(k+2)%4],L:RING[(k+3)%4]}));
const schOf=k=>({...DEFAULT_SCHEME,...SLOTS[k]});
const nm=c=>STDNAME[c],dot=c=>`<i class="fdot" style="background:${hex(dispRGB(c))}"></i>`;
let slot=0,c=null,e=null,free=0; // free: the empty slot for keyhole, 0 = not chosen
const sidesOf=s=>[['F','R'],['R','B'],['B','L'],['L','F']][s].map(f=>SLOTS[slot][f]);
const slotDots=s=>sidesOf(s).map(dot).join(''),slotNm=s=>sidesOf(s).map(nm).join('-');
// unknown places (top layer + the slot) start grey
const unknown=STK.map((s,i)=>CUBIE[i].length>1&&(s.p[1]===1||(s.p[0]===1&&s.p[2]===1&&s.p[1]<=0)));
const V1=new Player($('pkCv1'),true),V2=new Player($('pkCv2'),true);
for(const [V,y] of [[V1,-0.62],[V2,-0.62+Math.PI]]){V.pick=true;V.yaw=y;V.pitch=0.5}
function draw(){const st=SOLVED.slice(),mask=unknown.slice(),mark={};
  if(c!=null){for(const t in CARR[c]){st[t]=CARR[c][t];mask[t]=false}mark[c]='#ffd60a'}
  if(e!=null){for(const t in EARR[e]){st[t]=EARR[e][t];mask[t]=false}mark[e]='#ffd60a'}
  // the rest of a slot that holds one of the two pieces is not known
  for(const s of [slotIdx(c),slotIdx(e)])if(s>0)STK.forEach((q,i)=>{if(q.p[0]===OUT[s][0]&&q.p[2]===OUT[s][1]&&q.p[1]<1&&!CUBIE[i].includes(c)&&!CUBIE[i].includes(e))mask[i]=true});
  for(const V of [V1,V2]){V.scheme=schOf(slot);V.st=st;V.mask=mask;V.mark=mark;V.resize()}
  $('pkSlots').innerHTML='<span class="mute">ช่องที่จะใส่:</span>'+SLOTS.map((S,k)=>`<button data-k="${k}" aria-pressed="${k===slot}">${dot(S.F)}${dot(S.R)} ${nm(S.F)}-${nm(S.R)}</button>`).join('');
  $('pkCap1').textContent=`ด้านหน้า (${nm(SLOTS[slot].F)} ${nm(SLOTS[slot].R)})`;$('pkCap2').textContent=`ด้านหลัง (${nm(SLOTS[slot].B)} ${nm(SLOTS[slot].L)})`;
  $('pkDown').innerHTML='<span class="mute">มุมอยู่ในช่อง สีขาวหันลงล่าง:</span>'+OUT.map((_,s)=>`<button data-down="${s}" aria-pressed="${c===DOWN[s]}">${slotDots(s)} ${slotNm(s)}</button>`).join('')}
const msg=(h,cls='')=>{$('pkMsg').className=cls;$('pkMsg').innerHTML=h};
function guide(){const F=nm(SLOTS[slot].F);
  if(c==null&&e==null)return msg(`ถือ<b>เหลืองบน</b> ให้ช่องที่จะใส่อยู่<b>ขวาหน้า</b> แล้วแตะตรงที่เห็น<b>สีขาว</b>ของมุม กับตรงที่เห็น<b>สี${F}</b>ของขอบ ชิ้นไหนไปอยู่ในช่องอื่น ก็แตะที่ช่องนั้นได้`);
  if(e==null)return msg(`ดีแล้ว ต่อไปแตะตรงที่เห็น<b>สี${F}</b>ของขอบ (ขอบ${F}-${nm(SLOTS[slot].R)})`);
  if(c==null)return msg(`ดีแล้ว ต่อไปแตะตรงที่เห็น<b>สีขาว</b>ของมุม (ถ้าขาวหันลงล่าง กดปุ่มช่องที่มุมอยู่ด้านล่าง)`)}
// both pieces tapped: show what was found, open it only after "ตกลง" (in case of a mis-tap)
let found=null;
function find(){found=null;$('pkGo').hidden=true;$('pkKey').hidden=true;if(c==null||e==null)return guide();const r=MAP[c+','+e]||pull(c,e);
  if(!r)return msg('ไม่เจอเคสนี้ ลองเช็คว่าแตะถูกด้านไหม','bad');
  if(r.solved)return msg('คู่นี้เข้าที่แล้ว ไม่ต้องทำอะไร','ok');
  found=r;$('pkGo').hidden=false;
  if(r.pull){const a=slotIdx(c),b=slotIdx(e),w=[a>0&&a===b?`มุมกับขอบติดอยู่ในช่อง${slotNm(a)}`:'',a>0&&a!==b?`มุมติดอยู่ในช่อง${slotNm(a)}`:'',b>0&&a!==b?`ขอบติดอยู่ในช่อง${slotNm(b)}`:''].filter(Boolean).join(' ');
    return msg(`<b>${w}</b> ต้องดึงออกก่อน ${chips(r.pull)}<br>แล้วจะเป็น <b>F2L #${r.k+1}</b> เช็คภาพให้ตรงกับลูกจริง แล้วกด <b>ตกลง</b>`)}
  drawKey(r);
  msg(`ตรงกับ <b>F2L #${r.k+1}</b> (${F2LG[F2L[r.k][0]]})<br>เช็คภาพให้ตรงกับลูกจริง แล้วกด <b>ตกลง</b> (ถ้าจิ้มผิด แตะใหม่ได้เลย)`)}
const chips=x=>{const k=scheme;scheme=schOf(slot);try{return tokens(x).map(m=>`<span style="${chipStyle(m)}" class="pkchip">${mv(m)}</span>`).join(' ')}finally{scheme=k}};
// keyhole offer under the match: ask which slot is still empty, then show the moves for it
function drawKey(r){const box=$('pkKey');box.hidden=![1,2,3].some(s=>keyhole(c,e,s));if(box.hidden)return;
  const n=tokens(r.pre+' '+F2L[r.k][1]).length,k=free?keyhole(c,e,free):null,home=e===HOME[1]?'ขอบ':'มุม';
  box.innerHTML=`<b>${home}เข้าที่แล้ว ใช้ keyhole ได้</b> <span class="mute">ช่องไหนยังไม่ได้ใส่? (ถ้าใส่ครบแล้ว ใช้สูตรปกติ)</span>`+
    `<div class="filters">${[1,2,3].map(s=>`<button data-free="${s}" aria-pressed="${s===free}">${slotDots(s)} ${slotNm(s)}</button>`).join('')}</div>`+
    (k?`<p>${chips(k.alg)}<br><span class="mute">${tokens(k.alg).length} ท่า สูตรปกติ ${n} ท่า</span></p><button class="pri" id="pkKeyGo">ดูแบบ keyhole</button>`:'')}
$('pkKey').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||!found)return;
  if(b.dataset.free){free=+b.dataset.free;return drawKey(found)}
  const k=keyhole(c,e,free);window.refOpen?.('f'+found.k,{alg:k.alg,kh:k.kh,hide:[['FR','RB','BL','LF'][free]],sch:schOf(slot)});
  if(innerWidth<820)setTimeout(()=>$('r_playCard').scrollIntoView({behavior:'smooth',block:'start'}),120)});
function go(){const r=found;if(!r)return;
  const pre=(r.pull?` ดึงออก ${chips(r.pull)} ก่อน`:'')+(r.pre?` หมุนหน้าบน ${chips(r.pre)}${r.pull?'':' ก่อน'} แล้วเล่นสูตร`:'');
  msg(`เปิด <b>F2L #${r.k+1}</b> แล้ว${pre}`,'ok');$('pkGo').hidden=$('pkKey').hidden=true;
  window.refOpen?.('f'+r.k,{pre:r.pre,pull:r.pull,hide:[...new Set([slotIdx(c),slotIdx(e)])].filter(s=>r.pull&&s>0).map(s=>['FR','RB','BL','LF'][s]),sch:schOf(slot)});
  if(innerWidth<820)setTimeout(()=>$('r_playCard').scrollIntoView({behavior:'smooth',block:'start'}),120)}
function tap(si){if(si<0)return;const p=STK[si].p;
  if(isCornerPos(p))c=si;else if(isEdgePos(p))e=si;
  else return msg(CUBIE[si].length===1?'นั่นคือเซ็นเตอร์ แตะมุมหรือขอบแทน':'ชิ้นนี้เป็นของกากบาทขาว แตะมุมหรือขอบอื่นแทน','bad');
  draw();find()}
for(const V of [V1,V2])V.cv.addEventListener('click',ev=>{const r=V.cv.getBoundingClientRect();tap(V.hitAt(ev.clientX-r.left,ev.clientY-r.top))});
$('pkSlots').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;slot=+b.dataset.k;free=0;draw();find()});
$('pkDown').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;c=DOWN[+b.dataset.down];draw();find()});
$('pkGo').addEventListener('click',go);
$('pkReset').addEventListener('click',()=>{c=e=null;free=0;draw();find()});
window.addEventListener('rk-colours',()=>draw());
new ResizeObserver(()=>{for(const V of [V1,V2])V.resize()}).observe($('pkCv1'));
draw();guide();
window.rkPickTap=tap; // used by tests
}
