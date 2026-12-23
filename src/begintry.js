{
// ===== Beginner mode: practise one step alone. The app sets up a cube at the start of that step, the learner turns it on
// screen (or on a real cube), hints come only when asked for: 1 = which piece, 2 = what to do, 3 = turn by turn. =====
const B=window.rkBegin,{S,say,tell,held,chip}=B;
const T=new Player($('tyCv')),goal=new Player($('tyGoalCv'),true);
const NEED=3; // passes in a row without a hint before the step is ticked as learned
let R=null; // {k,t:trainer,st0,lv,max,key,part,over,said}
const q=[];let busy=false,setupFor='';
const passes=()=>safeLoad('rk_begin_pr')||{};
const clean=k=>{let n=0;for(const v of (passes()[k]||[]).slice().reverse()){if(v)break;n++}return n};
B.clean=clean;B.need=NEED;
const turns=h=>tokens(simplify(h.join(' '))).filter(m=>m[0]!=='y').length;
const pieceName=p=>`${p.length===3?'มุม':'ขอบ'}${p.map(c=>colName(c)).join('-')}`;
const keyOf=p=>p?p.piece?p.piece.slice().sort().join(''):p.info.t:'';

const OWN={piece:null,info:{t:'own'}};
function begin(k,st){B.pause();
  R={k,st0:st||LBL.start(k),lv:0,max:0,key:'',part:OWN,over:false,lost:false};R.t=LBL.trainer(k,R.st0);q.length=0;
  B.trying=true;B.render();T.anim=null;T.mark={};T.maskFn=null;T.yaw=-0.62;T.pitch=0.5;T.set(R.st0);
  B.paint(goal,k-1);$('tyReal').open=false;setupFor='';$('tyFormula').open=false;render();T.resize();goal.resize();scrollTo(0,0)}
function quit(){q.length=0;R=null;B.trying=false;T.mark={};T.maskFn=null;B.render();window.beginShown();scrollTo(0,0)}
B.start=begin;B.stopTry=()=>{if(B.trying){q.length=0;R=null;B.trying=false}};

// --- turning
const PAD=['R','L','U','D','F','B'];
$('tyPad').innerHTML=["","'"].map(s=>PAD.map(f=>`<button type="button" data-m="${f}${s}" aria-label="${f}${s?' ทวนเข็ม':' ตามเข็ม'}">${mv(f+s)}</button>`).join('')).join('')
  +`<button type="button" class="tyturn" data-m="y'">◀ หันด้านซ้ายมาหน้า</button><button type="button" class="tyturn" data-m="y">หันด้านขวามาหน้า ▶</button>`;
async function press(m){if(!R||R.over||q.length>11)return;q.push(m);if(busy)return;busy=true;
  while(R&&q.length){const r=R,x=q.shift(),fast=q.length?90:230;T.mark={};
    if(x==='undo'){if(!r.t.H.length)continue;const u=r.t.undo();await T.play(invertAlg(u),fast)}
    else{r.t.go(x);await T.play(x,fast)}
    if(R!==r)break;
    if(r.t.done&&x!=='undo'){q.length=0;pass()}
    render()}
  busy=false;if(R)T.set(R.t.now)}
$('tyPad').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b)press(b.dataset.m)});
$('tyUndo').addEventListener('click',()=>press('undo'));
$('tyReset').addEventListener('click',()=>{if(R)begin(R.k,R.st0)});
$('tyView').addEventListener('click',()=>T.resetView());

// --- finished: remember how many hints it took; three in a row without any ticks the step
function pass(){R.over=true;const k=R.k,p=passes(),was=clean(k);p[k]=[...(p[k]||[]),R.max].slice(-9);safeStore('rk_begin_pr',p);window.rkCount?.('begin-step','โหมดมือใหม่: ฝึกเฉพาะขั้นผ่าน');
  R.ticked=clean(k)>=NEED&&!B.okd()[k];if(R.ticked){B.setOk(k,true)}}

// --- hints
const LOOK={ycross:'ดูแค่ขอบสีเหลืองด้านบน ไม่ต้องสนใจมุม ตอนนี้เป็นจุด ตัว L หรือเส้น?',edges:'หมุนชั้นบนแล้วดูสีข้างของขอบทั้ง 4 ด้าน มีด้านไหนตรงกับจุดกลางบ้าง?',edgesOpp:'หมุนชั้นบนแล้วดูสีข้างของขอบทั้ง 4 ด้าน มีด้านไหนตรงกับจุดกลางบ้าง?',edgesTurn:'ขอบเรียงกันถูกแล้ว เหลือแค่ชั้นบนยังไม่ตรง',placeNone:'ดูมุมชั้นบนทีละมุม มีมุมไหนที่ 3 สีตรงกับ 3 หน้ารอบตัวมันบ้างไหม?',last:'มุมเหลืองครบแล้ว เหลือแค่ชั้นบนยังไม่ตรง',own:'กำลังทำสูตรของขั้นนี้ถูกทางแล้ว ทำต่อให้จบสูตร'};
function hintNow(){const h=R.t.hint();if(h.lost!==undefined)return h;
  R.lost=false;R.part=h.part||OWN;const key=keyOf(R.part);
  if(R.key!==key){R.key=key;R.lv=0} // next piece: try it alone again first
  return h}
function ask(){if(!R||R.over)return;const h=hintNow();if(h.lost!==undefined){R.lost=true;R.max=Math.max(R.max,1);return render()}R.lv=Math.min(3,R.lv+1);R.max=Math.max(R.max,R.lv);render()}
$('tyAsk').addEventListener('click',ask);
$('tyFormula').addEventListener('toggle',()=>{if($('tyFormula').open&&R&&!R.over&&R.max<2){R.max=2;render()}}); // looking the formula up counts as a hint
$('tyHint').addEventListener('click',e=>{if(e.target.closest('#tyBackTo')&&R){const h=R.t.hint();for(let n=h.lost||0;n--;)press('undo')}});

const grey=part=>st=>{const keep=new Set(part.piece?LBL.find(st,part.piece):[]);
  return STK.map((s,i)=>{const n=s.p.filter(v=>v).length;if(n===1||keep.has(i))return false;if(part.piece)return true;
    return !(CUBIE[i].some(j=>st[j]==='U')&&(part.info.t==='placeNone'?n===3:part.info.t==='last'?true:n===2))})};

function render(){if(!R)return;const {k,t}=R,s=S[k-1],over=R.over,H=t.H;
  $('tyTitle').textContent=`ฝึกขั้นที่ ${k}: ${s.n}`;$('tyCount').textContent=H.length?`บิดไป ${turns(H)} ท่า`:'';
  $('tySub').textContent=k===1?'โจทย์สุ่ม ทำขั้นนี้ให้เสร็จเอง ลากที่ลูกเพื่อดูด้านอื่นได้':'ขั้นก่อนหน้าเสร็จให้แล้ว ทำขั้นนี้ให้เสร็จเอง ลากที่ลูกเพื่อดูด้านอื่นได้';
  document.querySelectorAll('#tyPad [data-m]').forEach(b=>{b.disabled=over;if(!b.classList.contains('tyturn'))b.style.cssText=held(t.now,()=>chipStyle(b.dataset.m))});
  $('tyUndo').disabled=over||!H.length;$('tyReset').disabled=!H.length;
  $('tyGoalT').textContent=s.goal;$('tyGoalV').textContent=s.check;
  $('tyFormula').hidden=!s.alg.length;$('tyAlgs').innerHTML=s.alg.map(([l,x])=>`<div class="balg"><span class="mute">${l}</span><div>${fmtAlg(x)}</div></div>`).join('');
  // hints
  $('tyHintCard').hidden=over;$('tyWin').hidden=!over;
  if(!over){const h=hintNow(),lost=h.lost!==undefined,lv=lost?0:R.lv,own=R.part===OWN,p=R.part;
    T.mark={};if(lv&&p.piece)LBL.find(t.now,p.piece).forEach(i=>T.mark[i]='#ff4fd8');T.maskFn=lv>=2&&!own?grey(p):null;T.draw();
    let out='';
    if(lost&&(R.lost||R.lv))out=`<p>${k===8?'ออกนอกสูตรแล้ว จุดที่พลาดบ่อยคือลืมบิด D ปิดท้ายรอบก่อนหมุนชั้นบน':'ตอนนี้ขั้นก่อนหน้าหลุดอยู่ ถ้ากำลังทำสูตรค้างไว้ ทำต่อให้จบได้เลย ถ้าหลงแล้วให้ย้อนกลับไปจุดที่ยังไม่พัง'}</p><button type="button" id="tyBackTo">◀ ย้อนให้ ${h.lost} ท่า</button>`;
    else if(!lv)out='<p class="mute">ลองเองก่อน ติดตรงไหนค่อยกด คำใบ้จะบอกเพิ่มทีละนิด</p>';
    else{out=`<p><b class="tyn">1</b> ${p.piece?`มองหา <b>${pieceName(p.piece)}</b> มีกรอบสีชมพูอยู่บนลูก ถ้าไม่เห็นให้ลากลูกดูด้านอื่น`:LOOK[p.info.t]}</p>`;
      if(lv>1&&!own)out+=`<p><b class="tyn">2</b> ${say(p)}</p>`;
      if(lv>2){const e=tell({m:h.m,before:t.now});out+=`<div class="bmoverow"><div class="bigmove big" style="${chip({m:h.m,before:t.now})||'background:var(--panel2)'}">${mv(h.m)}</div><div><h3>${e.t}</h3><p class="mute">${e.d}</p></div></div>`}}
    if(h.warn&&lv)out+=B.warnD;
    $('tyHint').innerHTML=out;const a=$('tyAsk');a.hidden=lost&&(R.lost||R.lv>0)||lv>2;a.textContent=['ขอคำใบ้: ดูชิ้นไหน','ใบ้เพิ่ม: ต้องทำอะไร','บอกท่าเลย'][lv]||''}
  else{T.mark={};T.maskFn=null;T.draw();const n=clean(k),no=R.max===0;
    $('tyWin').innerHTML=`<h3 class="tyok">${ic('check')} ผ่านขั้นที่ ${k} แล้ว!</h3><p>${R.real?'':`ใช้ ${turns(H)} ท่า `}${no?'ทำเองทั้งหมด ไม่ใช้คำใบ้เลย':'มีใช้คำใบ้ช่วย รอบหน้าลองไม่เปิดดูนะ'}</p>
      <p class="tydots">${Array.from({length:NEED},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}<span class="mute">${R.ticked?'ทำเองได้ 3 โจทย์ติดกัน ติ๊กว่าขั้นนี้ทำเองได้แล้วให้เลย':n>=NEED?'ขั้นนี้คล่องแล้ว ไปฝึกขั้นอื่นได้เลย':`ทำเองติดกันอีก ${NEED-n} โจทย์ จะนับว่าทำขั้นนี้เองได้แล้ว`}</span></p>
      <div class="row"><button class="pri" type="button" data-go="${k}">โจทย์ใหม่ ขั้นเดิม</button>${k<8?`<button type="button" data-go="${k+1}">ฝึกขั้นที่ ${k+1} ต่อ</button>`:''}</div>`}
}
$('tyWin').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)begin(+b.dataset.go)});
$('tyQuit').addEventListener('click',quit);

// --- the same cube in the hand: short turns from a solved cube to this starting point
$('tyReal').addEventListener('toggle',async()=>{if(!$('tyReal').open||!R)return;const r=R,id=r.st0.join('');if(setupFor===id)return;setupFor=id;
  $('tySetup').innerHTML='<p class="mute">กำลังคิดท่าตั้งโจทย์…</p>';const sol=await window.rkShortest(r.st0);if(R!==r)return;
  if(!sol){$('tySetup').innerHTML='<p class="mute">เบราว์เซอร์นี้คิดท่าตั้งโจทย์ไม่ได้ ฝึกบนจอแทนได้เลย</p>';return}
  const su=tokens(invertAlg(sol));
  $('tySetup').innerHTML=`<p>ใช้ลูกที่แก้เสร็จแล้ว ถือเหลืองบน เขียวหันเข้าหาตัว แล้วบิดตามนี้ ${su.length} ท่า</p><div class="chips">${su.map(m=>`<span style="${chipStyle(m)}">${mv(m)}</span>`).join('')}</div>
    <p class="mute">จะได้โจทย์เดียวกับตอนเริ่มบนจอ ลองทำบนลูกจริงให้ได้ตามภาพเป้าหมาย</p><button type="button" id="tyRealOk">ทำบนลูกจริงเสร็จแล้ว</button>`});
$('tySetup').addEventListener('click',e=>{if(e.target.closest('#tyRealOk')&&R&&!R.over&&!busy){R.real=true;pass();render();$('tyWin').scrollIntoView({block:'nearest',behavior:'smooth'})}});

// keyboard: the letter keys turn that face, Shift = the other way (works on a Thai layout too)
addEventListener('keydown',e=>{if(!R||!$('begin').classList.contains('on')||e.ctrlKey||e.altKey||e.metaKey||e.repeat||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))return;
  if(e.key==='ArrowLeft'||e.key==='Backspace'){e.preventDefault();press('undo');return}
  const m=/^Key([RLUDFBY])$/.exec(e.code);if(m){e.preventDefault();press((m[1]==='Y'?'y':m[1])+(e.shiftKey?"'":''))}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-try]');if(b)begin(+b.dataset.try)});
B.tryShown=()=>{T.resize();goal.resize()};
window.addEventListener('rk-colours',()=>{if(R)render()});
}
