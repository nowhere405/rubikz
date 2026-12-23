{
// ===== Beginner mode: learn to solve the cube in 8 steps (solver: lbl.js). Fewer tabs, one thing at a time. =====
// Mode is kept in rk_mode and on <html data-mode>. Opening the site with #begin switches it on (link to send a friend).
const root=document.documentElement,W='D',Y='U';
const S=[
 {n:'ดอกเดซี่',goal:'ขอบสีขาว 4 ชิ้น อยู่รอบจุดกลางสีเหลือง',
  how:'หาชิ้นขอบ (ชิ้นที่มี 2 สี) ที่มีสีขาว แล้วบิดพาขึ้นชั้นบนทีละชิ้น ให้ด้านขาวหันขึ้น ก่อนบิดขึ้น หมุนชั้นบนหลบให้มีที่ว่างก่อน กลีบเดิมจะได้ไม่หลุด',alg:[],check:'มองจากด้านบน: กลางเหลือง รอบ ๆ เป็นขอบขาวครบ 4 ชิ้น มุมเป็นสีอะไรก็ได้'},
 {n:'กากบาทขาว',goal:'กากบาทขาวที่ด้านล่าง และสีข้างตรงกับจุดกลาง',
  how:'หมุนชั้นบนจนสีด้านข้างของกลีบตรงกับจุดกลางหน้านั้น แล้วบิดหน้านั้น 2 ครั้ง กลีบจะลงไปอยู่ด้านล่าง ทำให้ครบ 4 กลีบ',alg:[],check:'แอบดูด้านล่าง: เป็นกากบาทขาว และขอบแต่ละด้านสีเดียวกับจุดกลาง'},
 {n:'มุมขาว',goal:'ชั้นล่างเสร็จทั้งชั้น',
  how:'หามุมที่มีสีขาวในชั้นบน หมุนมาไว้เหนือช่องของมัน (ช่องที่อยู่ระหว่างจุดกลางอีก 2 สีของมุมนั้น) แล้วทำสูตรนี้ซ้ำจนมุมลงช่องและขาวหันลง ไม่เกิน 5 รอบ',alg:[['สูตรเดียวใช้ได้ทุกมุม',LBL.ALG.corner]],check:'ชั้นล่างสีตรงกันทุกด้าน และด้านล่างขาวทั้งหน้า'},
 {n:'ขอบชั้นกลาง',goal:'สองชั้นล่างเสร็จ',
  how:'หาขอบในชั้นบนที่ไม่มีสีเหลือง หมุนให้สีด้านหน้าตรงกับจุดกลาง แล้วดูสีด้านบนของขอบนั้น ว่าต้องลงไปทางขวาหรือทางซ้าย',alg:[['ลงทางขวา',LBL.ALG.right],['ลงทางซ้าย',LBL.ALG.left]],check:'สองชั้นล่างสีตรงกันครบทุกด้าน เหลือแค่ชั้นบน'},
 {n:'กากบาทเหลือง',goal:'กากบาทเหลืองที่ด้านบน',
  how:'ดูเฉพาะขอบสีเหลืองด้านบน ไม่ต้องสนใจมุม ถ้าเป็นจุดให้ทำสูตรเลย ถ้าเป็นตัว L ให้หันแขนไปทางหลังกับซ้าย ถ้าเป็นเส้นให้วางแนวนอน แล้วทำสูตร ทำซ้ำไม่เกิน 3 รอบ',alg:[['จุด, ตัว L, เส้น ใช้สูตรเดียวกัน',LBL.ALG.cross]],check:'มองจากด้านบนเห็นกากบาทเหลือง มุมยังไม่เหลืองก็ไม่เป็นไร'},
 {n:'ขอบเหลืองตรงสี',goal:'ขอบชั้นบนสีตรงกับจุดกลางทั้ง 4 ด้าน',
  how:'หมุนชั้นบนจนมีขอบตรงสี 2 ด้านที่ติดกัน หันลูกให้ 2 ด้านนั้นอยู่ข้างหลังกับข้างขวา แล้วทำสูตร ถ้าตรงแค่ด้านตรงข้ามกัน ทำสูตรไปก่อน 1 รอบแล้วค่อยดูใหม่',alg:[['สลับขอบ 2 ชิ้น',LBL.ALG.edges]],check:'ทุกด้าน: ขอบบนสีเดียวกับจุดกลาง'},
 {n:'มุมเหลืองถูกที่',goal:'มุมชั้นบนอยู่ถูกที่ครบ 4 มุม ยังบิดอยู่ได้',
  how:'มุมที่ "ถูกที่" คือมุมที่มี 3 สีตรงกับ 3 หน้ารอบตัวมัน ถึงจะหันผิดด้านก็นับ เจอมุมที่ถูกที่แล้วให้หันมาไว้หน้าขวา แล้วทำสูตร ถ้ายังไม่มีเลย ทำสูตรไปก่อน 1 รอบ',alg:[['วนมุมอีก 3 ชิ้น',LBL.ALG.place]],check:'ดูทีละมุม: มี 3 สีเดียวกับหน้าที่ล้อมมันอยู่ ไม่ต้องสนว่าหันถูกหรือยัง'},
 {n:'พลิกมุมให้จบ',goal:'เสร็จทั้งลูก!',
  how:'เอามุมที่ยังไม่เหลืองมาไว้หน้าขวา ทำสูตรซ้ำ 2 หรือ 4 รอบจนเหลืองหันขึ้น ทุกรอบต้องทำครบ 4 ท่า มุมจะดูถูกตั้งแต่ท่าที่ 3 ของรอบสุดท้าย แต่ต้องบิด D ปิดท้ายด้วยเสมอ แล้วหมุนแค่ชั้นบนพามุมถัดไปมาที่เดิม ห้ามหันทั้งลูก ระหว่างทางลูกจะดูเละ เป็นเรื่องปกติ จะกลับมาเองตอนมุมสุดท้าย',alg:[['ทำซ้ำจนมุมหันถูก',LBL.ALG.twist]],check:'ทุกหน้าเป็นสีเดียวกัน'}];
// step 8: the corner already looks right before the last D of the round, and stopping there ruins the bottom layer
const WARN_D='<p class="bwarn"><b>ยังไม่จบ!</b> มุมดูถูกแล้วก็จริง แต่ต้องบิด D อีก 1 ท่า ไม่อย่างนั้นชั้นล่างจะพัง</p>';
const lastD=x=>x&&x.k===7&&x.m==='D'&&LBL.at(x.before,'U','F','R')[0]===Y;
const cn=c=>colName(c),pn=p=>p.map(cn).join('-');
const layer=s=>s.p[1]>0?(s.f==='U'?'อยู่ชั้นบนแล้ว':'อยู่ชั้นบน แต่ขาวหันออกด้านข้าง'):s.p[1]<0?(s.f==='D'?'อยู่ชั้นล่าง ขาวหันลง':'อยู่ชั้นล่าง ขาวหันออกด้านข้าง'):'อยู่ชั้นกลาง';
function say(p){const i=p.info,w=p.piece&&pn(p.piece);switch(i.t){
  case 'petal':return `<b>ขอบ${w}</b> ${layer(i.from)} พาขึ้นไปเป็นกลีบ ให้ขาวหันขึ้น`;
  case 'down':return `<b>ขอบ${w}</b> หมุนให้สี${cn(i.c)}ตรงกับจุดกลาง${cn(i.c)} แล้วพลิกหน้านั้นลง 2 ครั้ง`;
  case 'corner':return `<b>มุม${w}</b> ${i.own?'อยู่ในช่องแล้วแต่ยังบิดอยู่':'เอามาไว้เหนือช่องหน้าขวา แล้ว'} ทำสูตร ${i.n} รอบ`;
  case 'cornerOut':return `<b>มุม${w}</b> ติดผิดช่องอยู่ชั้นล่าง ทำสูตร 1 รอบให้หลุดขึ้นมาก่อน`;
  case 'middle':return `<b>ขอบ${w}</b> ด้านหน้าตรงกับ${cn(i.front)}แล้ว ด้านบนเป็นสี${cn(i.to)} ซึ่งอยู่ทาง${i.dir==='right'?'ขวา':'ซ้าย'} ใช้สูตรลง${i.dir==='right'?'ขวา':'ซ้าย'}`;
  case 'middleOut':return `<b>ขอบ${w}</b> ติดผิดที่อยู่ชั้นกลาง ทำสูตร 1 รอบให้หลุดขึ้นมาก่อน`;
  case 'ycross':return {dot:'ด้านบนมีแค่ <b>จุด</b> ทำสูตรเลย',ell:'ด้านบนเป็น <b>ตัว L</b> ให้แขนชี้ไปหลังกับซ้าย แล้วทำสูตร',line:'ด้านบนเป็น <b>เส้น</b> วางให้เป็นแนวนอน แล้วทำสูตร'}[i.shape];
  case 'edges':return 'มีขอบตรงสี <b>2 ด้านที่ติดกัน</b> ให้อยู่ข้างหลังกับข้างขวา แล้วทำสูตร';
  case 'edgesOpp':return 'ขอบที่ตรงสีอยู่ <b>คนละฝั่งกัน</b> ทำสูตร 1 รอบก่อน แล้วค่อยดูใหม่';
  case 'edgesTurn':return 'แค่หมุนชั้นบน ขอบก็ตรงสีครบทุกด้าน';
  case 'place':return `<b>มุม${w}</b> ถูกที่แล้ว ให้อยู่หน้าขวา แล้วทำสูตรวนอีก 3 มุม`;
  case 'placeNone':return 'ยังไม่มีมุมไหนถูกที่ ทำสูตร 1 รอบก่อน';
  case 'twist':return `<b>มุม${w}</b> อยู่หน้าขวาบน ทำสูตร ${i.n} รอบจนเหลืองหันขึ้น อย่าหันทั้งลูก`;
  case 'last':return 'หมุนชั้นบนให้ตรง แล้วเสร็จเลย!'}return ''}

// --- goal pictures: only the pieces that matter keep their colour
const n0=p=>p.filter(v=>v).length,A=(...a)=>applyAlg(SOLVED,a.join(' '));
const tw=LBL.ALG.twist,twisted=A(tw,tw,'U',tw,tw,'U',tw,tw,"U2"); // three corners twisted in place, everything else solved
const G=[
 {st:A('F2 R2 B2 L2'),on:(s,p)=>n0(p)===1||(p.length&&s.has(W)&&n0(p)===2)},
 {st:SOLVED,low:1,on:(s,p)=>n0(p)===1||(s.has(W)&&n0(p)===2)},
 {st:SOLVED,low:1,on:(s,p)=>n0(p)===1||s.has(W)},
 {st:SOLVED,on:(s,p)=>n0(p)===1||!s.has(Y)},
 {st:SOLVED,on:(s,p,f)=>n0(p)===1||!s.has(Y)||(f==='U'&&n0(p)===2)},
 {st:SOLVED,on:(s,p)=>n0(p)===1||!s.has(Y)||n0(p)===2},
 {st:twisted,on:()=>true},{st:SOLVED,on:()=>true}];
function paint(pl,k){const g=G[k];pl.mask=STK.map((x,i)=>!g.on(new Set(CUBIE[i].map(j=>g.st[j])),x.p,x.f));pl.st=g.st;pl.yaw=-0.62;pl.pitch=g.low?-0.55:k===0||k===4?0.85:0.5}
const thumbs=[];
$('bSteps').innerHTML=S.map((s,k)=>`<button type="button" class="bstep" data-k="${k}"><canvas width="120" height="120" aria-hidden="true"></canvas><span><b>${k+1}. ${s.n}</b><span class="mute">${s.goal}</span></span><i class="bok"></i></button>`).join('');
document.querySelectorAll('#bSteps canvas').forEach((c,k)=>{const p=new Player(c,true);paint(p,k);thumbs.push(p)});
const gp=new Player($('bGoalCv'),true),P=new Player($('bCv'));
const KINDS=[p=>n0(p)===1,p=>n0(p)===2,p=>n0(p)===3];
document.querySelectorAll('#bKinds canvas').forEach((c,k)=>{const p=new Player(c,true);p.mask=STK.map(x=>!KINDS[k](x.p));thumbs.push(p)});

// --- the lesson: flat list of moves, each knows its step / part / bracket
let J=null,busy=false,queued=0,auto=false;
const okd=()=>safeLoad('rk_begin_ok')||{};
function make(st,at){
  const stages=LBL.solve(st),mv=[];let s=st;const from=[],end=[];
  stages.forEach((g,k)=>{from[k]=mv.length;g.parts.forEach((p,pi)=>p.segs.forEach((q,qi)=>q.m.forEach(m=>{mv.push({m,k,p:pi,q:qi,before:s});s=applyMove(s,m)})));end[k]=mv.length});
  J={st,stages,mv,from,end,final:s,i:0,k:0};
  if(at&&at.k>=0&&at.k<8&&at.i>=from[at.k]&&at.i<=end[at.k]){J.i=at.i;J.k=at.k}
  else J.k=Math.max(0,stages.findIndex(g=>g.parts.length)); // steps that are already done are skipped
}
const stAt=i=>i<J.mv.length?J.mv[i].before:J.final;
const store=()=>safeStore('rk_begin',J?{st:J.st.join(''),i:J.i,k:J.k}:null);
// the part on screen: the one being played, or the first one of the step when nothing has been turned yet
const cur=()=>{const a=J.from[J.k],b=J.end[J.k];if(a===b)return null;return J.mv[J.i===a?a:J.i-1]};
const upcoming=()=>J.i<J.end[J.k]?J.mv[J.i]:null;
// colours of the faces as the cube is held right now (whole-cube turns move the centres)
const held=(st,fn)=>{const k=scheme;scheme={};for(const f of FACES)scheme[f]=DEFAULT_SCHEME[LBL.ctr(st,f)];try{return fn()}finally{scheme=k}};
function tell(x){return held(x.before,()=>{const t=parseMove(x.m);
  if(t.base==='y'){const f=LBL.ctr(applyMove(x.before,x.m),'F');return {t:`หันทั้งลูก ให้สี${STDNAME[DEFAULT_SCHEME[f]]}มาอยู่ด้านหน้า`,d:`ยังไม่ได้บิดชั้นไหน แค่หมุนข้อมือไปทาง${t.amt===1?'ซ้าย':t.amt===3?'ขวา':'ไหนก็ได้ครึ่งรอบ'} เหลืองอยู่บนเหมือนเดิม`}}
  const [,cw,ccw]=BASE_DESC[t.base];
  return {t:`${t.base==='U'||t.base==='D'?'ชั้น':'ด้าน'}${TH[t.base]} (สี${colName(t.base)}) ${t.amt===2?'2 ครั้ง':t.amt===1?'ตามเข็ม':'ทวนเข็ม'}`,d:t.amt===2?'บิดครึ่งรอบ ทิศไหนก็ได้ ผลเหมือนกัน':t.amt===1?cw:ccw}})}
const chip=x=>held(x.before,()=>chipStyle(x.m));
function mark(i){const c=i>J.from[J.k]?J.mv[i-1]:J.mv[i];const p=c&&c.k===J.k&&J.stages[J.k].parts[c.p];const o={};
  if(p&&p.piece&&i<J.end[J.k])LBL.find(stAt(i),p.piece).forEach(si=>o[si]='#ff4fd8');P.mark=o}

function render(){
  const has=!!J,tr=window.rkBegin.trying;$('bIntro').hidden=has||tr;$('bLesson').hidden=!has||tr;$('bTry').hidden=!tr;const ok=okd(),cnt=S.filter((_,k)=>ok[k+1]).length;
  document.querySelectorAll('#bSteps .bok').forEach((e,k)=>{e.innerHTML=ok[k+1]?ic('check'):'';e.title=ok[k+1]?'ทำเองได้แล้ว':''});
  $('bGrad').hidden=cnt<8;
  if(has)renderStep()}
let shownPart='';
function renderStep(){
  const k=J.k,s=S[k],g=J.stages[k],a=J.from[k],b=J.end[k],c=cur(),nx=upcoming(),end=J.i===b,ok=okd();
  $('bDots').innerHTML=S.map((x,j)=>`<button type="button" data-k="${j}" class="${j<k||(j===k&&end)?'done':''}" ${j===k?'aria-current="step"':''} aria-label="ขั้นที่ ${j+1} ${x.n}">${j+1}</button>`).join('');
  $('bTitle').textContent=`ขั้นที่ ${k+1}: ${s.n}`;
  $('bCount').textContent=a===b?'':`ท่าที่ ${J.i-a} จาก ${b-a}`;
  $('bPart').innerHTML=a===b?'ขั้นนี้เสร็จอยู่แล้ว ข้ามได้เลย':say(g.parts[c.p]);
  // big move
  const big=$('bMove');big.classList.remove('pop');
  if(end){big.className='bigmove bdone';big.style.cssText='';big.innerHTML=ic('check');
    const fin=k===7;$('bMoveT').textContent=fin?'เสร็จทั้งลูกแล้ว เก่งมาก!':`จบขั้นที่ ${k+1}`;$('bMoveD').textContent=(fin?'':'เทียบกับลูกจริงก่อนไปต่อ ')+s.check}
  else if(J.i===a){big.className='bigmove bready';big.style.cssText='';big.textContent='พร้อม';$('bMoveT').textContent=J.i===0?'ถือเหลืองบน เขียวหันเข้าหาตัว':'ถือลูกให้เหมือนภาพ แล้วเริ่มได้เลย';
    $('bMoveD').textContent=J.i===0?'ดูที่จุดกลางของแต่ละหน้า จุดกลางไม่เคยย้ายที่ กรอบสีชมพูคือชิ้นที่กำลังทำ':'ดูจุดกลางด้านหน้ากับด้านขวาให้ตรงกับจอ'}
  else{const m=J.mv[J.i-1],e=tell(m);big.className='bigmove big pop';big.style.cssText=chip(m);if(!chip(m))big.style.background='var(--panel2)';big.innerHTML=mv(m.m);$('bMoveT').textContent=e.t;$('bMoveD').textContent=e.d}
  $('bNext').textContent=end?(k===7?'เล่นอีกลูก':'ขั้นต่อไป ▶'):J.i===a?'เริ่มท่าแรก ▶':'ท่าถัดไป ▶';
  $('bBack').disabled=J.i===0&&k===0;$('bAgain').disabled=J.i===a;$('bPlay').disabled=end;
  $('bWarn').innerHTML=J.i>a&&lastD(nx)?WARN_D:'';$('bTryThis').dataset.try=k+1;
  $('bUp').innerHTML=nx&&J.i>a?`ต่อไป: <b class="chip" style="${chip(nx)}">${mv(nx.m)}</b> ${tell(nx).t}`:'&nbsp;';
  // chips of this part, in labelled brackets
  const first=c?J.mv.findIndex(x=>x.k===k&&x.p===c.p):0;let n=first;
  $('bChips').innerHTML=c?g.parts[c.p].segs.map(q=>`<i class="cg lab" data-l="${q.l}">${q.m.map(m=>{const i=n++;return `<span data-i="${i}" class="${i<J.i-1?'done':i===J.i-1?'cur':''}" style="${chip(J.mv[i])}">${mv(m)}</span>`}).join('')}</i>`).join(''):'';
  $('bPartN').textContent=c&&g.parts.length>1?`ชุดที่ ${c.p+1} จาก ${g.parts.length} ของขั้นนี้`:'ท่าของขั้นนี้';$('bChipBox').hidden=!c;
  if(shownPart!==k+''){shownPart=k+'';paint(gp,k);gp.resize();
    $('bGoalT').textContent=s.goal;$('bGoalV').textContent=G[k].low?'ภาพนี้มองจากด้านล่าง สีเทาคือยังไม่ต้องสนใจ':k<6?'สีเทาคือยังไม่ต้องสนใจ':k===6?'มุมอยู่ถูกที่แล้ว แค่ยังหันผิดด้าน':'';$('bHow').textContent=s.how;
    $('bAlgs').innerHTML=s.alg.map(([l,x])=>`<div class="balg"><span class="mute">${l}</span><div>${fmtAlg(x)}</div></div>`).join('')||'<p class="mute" style="margin:0">ขั้นนี้ไม่มีสูตรให้จำ ค่อย ๆ มองหาชิ้นขาว</p>'}
  $('bOk').checked=!!ok[k+1];
}
const dur=()=>2100-+$('bSpeed').value;
const sync=()=>{store();render()};
async function step(user){
  if(!J)return false;
  if(busy){if(user)queued=Math.min(queued+1,12);return false}
  if(J.i>=J.end[J.k])return false;
  busy=true;const x=J.mv[J.i];J.i++;mark(J.i);sync();await P.play(x.m,queued?dur()*.5:dur());busy=false;
  if(J.i===J.mv.length&&J.k===7){window.rkPracticed?.();window.rkToast?.('แก้รูบิคครบทั้งลูกแล้ว!','trophy');window.rkCount?.('begin-solved','โหมดมือใหม่: ทำครบทั้งลูก')}
  if(queued&&J.i<J.end[J.k]){queued--;step()}else queued=0;return true}
async function idle(){auto=false;queued=0;while(busy)await new Promise(r=>setTimeout(r,20))}
async function goTo(k,i){await idle();if(!J)return;J.k=k;J.i=i;P.anim=null;mark(i);P.set(stAt(i));sync()}
function next(){if(!J)return;stopAuto();if(busy)return step(true);if(J.i<J.end[J.k])return step(true);
  if(J.k<7)return goTo(J.k+1,J.from[J.k+1]);quit()}
async function back(){if(!J)return;stopAuto();if(busy)return;
  if(J.i>J.from[J.k]){busy=true;const x=J.mv[J.i-1];J.i--;mark(J.i);sync();await P.play(invertAlg(x.m),dur()*.7);busy=false}
  else if(J.k>0)goTo(J.k-1,J.end[J.k-1])}
async function again(){if(!J||busy||J.i<=J.from[J.k])return;stopAuto();busy=true;const i=J.i;P.mark={};P.set(stAt(i-1));await new Promise(r=>setTimeout(r,350));mark(i);await P.play(J.mv[i-1].m,dur());busy=false}
function stopAuto(){auto=false;$('bPlay').textContent='▶ บิดให้ดูจนจบวงเล็บ'}
async function play(){if(!J||J.i>=J.end[J.k])return;if(auto)return stopAuto();if(busy)return;auto=true;$('bPlay').textContent='⏸ หยุด';const x=J.mv[J.i],id=y=>y&&[y.k,y.p,y.q].join();
  while(auto&&id(J&&J.mv[J.i])===id(x)&&await step())await new Promise(r=>setTimeout(r,dur()*.4));stopAuto()}
async function quit(){await idle();J=null;shownPart='';sync();thumbs.forEach(p=>p.resize());scrollTo(0,0)}
const tabBtn=t=>document.querySelector(`nav .tab[data-t="${t}"]`);

// --- switching the mode
const on=()=>root.dataset.mode==='begin';
function setMode(b,stay){root.dataset.mode=b?'begin':'full';safeStore('rk_mode',root.dataset.mode);
  $('uiModeB').setAttribute('aria-pressed',b);$('uiModeF').setAttribute('aria-pressed',!b);if(!stay)tabBtn(b?'begin':'home').click()}
window.rkBeginSolve=(st,label)=>{if(!on())return false;window.rkBegin.stopTry?.();idle().then(()=>{make(st.slice());shownPart='';
    $('bScr').hidden=!label;$('bScr').innerHTML=label||'';mark(0);P.resetView();P.set(st);store();tabBtn('begin').click();scrollTo(0,0);window.rkCount?.('begin-start','โหมดมือใหม่: เริ่มลูกใหม่')});return true};
window.rkBegin={pause:()=>stopAuto(),S,G,say,tell,held,chip,paint,render,okd,warnD:WARN_D,trying:false,setOk};
window.beginShown=()=>{render();window.rkBegin.tryShown?.();P.resize();gp.resize();thumbs.forEach(p=>p.resize())};
$('uiModeB').addEventListener('click',()=>setMode(true));$('uiModeF').addEventListener('click',()=>setMode(false));
document.addEventListener('click',e=>{const b=e.target.closest('[data-mode-to]');if(b)setMode(b.dataset.modeTo==='begin')});
$('bScan').addEventListener('click',()=>tabBtn('scan').click());$('bRandom').addEventListener('click',()=>$('btnScramble').click());
$('bRescan').addEventListener('click',()=>{stopAuto();tabBtn('scan').click()});$('bQuit').addEventListener('click',quit);
$('bNext').addEventListener('click',next);$('bBack').addEventListener('click',back);$('bAgain').addEventListener('click',again);$('bPlay').addEventListener('click',play);$('bView').addEventListener('click',()=>P.resetView());
$('bSpeed').addEventListener('pointerup',e=>e.currentTarget.blur());
$('bDots').addEventListener('click',e=>{const b=e.target.closest('button');if(b){stopAuto();goTo(+b.dataset.k,J.from[+b.dataset.k])}});
$('bChips').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b){stopAuto();goTo(J.k,+b.dataset.i+1)}});
$('bSteps').addEventListener('click',e=>{const b=e.target.closest('.bstep');if(!b)return;const s=S[+b.dataset.k];const o=$('bPeek');
  const same=o.dataset.k===b.dataset.k&&!o.hidden;o.hidden=same;o.dataset.k=b.dataset.k;if(same)return;
  o.innerHTML=`<h3>${+b.dataset.k+1}. ${s.n}</h3><p>${s.how}</p>${s.alg.map(([l,x])=>`<div class="balg"><span class="mute">${l}</span><div>${fmtAlg(x)}</div></div>`).join('')}
  <button type="button" class="pri" data-try="${+b.dataset.k+1}" style="margin-top:10px">ฝึกเฉพาะขั้นนี้</button>`;b.after(o)});
function setOk(n,v){const o=okd();o[n]=v;safeStore('rk_begin_ok',o);if(v)window.rkToast?.(S.every((_,k)=>o[k+1])?'ทำเองได้ครบทั้ง 8 ขั้นแล้ว!':`ขั้นที่ ${n} ทำเองได้แล้ว`,'check')}
$('bOk').addEventListener('change',()=>{setOk(J.k+1,$('bOk').checked);render()});
addEventListener('keydown',e=>{if(!$('begin').classList.contains('on')||!J||window.rkBegin.trying||e.repeat)return;if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))return;
  const d=stepKey(e);if(!d)return;e.preventDefault();document.activeElement?.blur?.();d>0?next():back()});
window.addEventListener('rk-colours',()=>{shownPart='';render()});

// --- boot: continue the saved cube; #begin in the address turns the mode on
{const v=safeLoad('rk_begin');if(v&&typeof v.st==='string'&&/^[URFDLB]{54}$/.test(v.st)){try{make([...v.st],v);mark(J.i);P.st=stAt(J.i)}catch(_){J=null}}
 const h=location.hash.slice(1),b=h==='begin'||safeLoad('rk_mode')==='begin';
 setMode(b,true);if(b)setTimeout(()=>tabBtn(['begin','scan','notation','timer'].includes(h)?h:'begin').click())}
}
