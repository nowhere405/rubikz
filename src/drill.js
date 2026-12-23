{
// ===== Case drill, two ways: recall the algorithm yourself (reviews planned by day), or name the case from 4 choices
// (missed cases come back more often). =====
const DK='rk_drill',PK='rk_drill_opts';
let stats=safeLoad(DK)||{};             // id -> {ok,bad,ms (sum of correct recognition times)}
let o={set:'pll',pool:'l4',mode:'recall',...(safeLoad(PK)||{})};
let cur=null,curSt=null,curAuf='',opts=[],t0=0,answered=false,last=[],sess={ok:0,n:0},okToday=0;
const L4={oll:[21,22,23,24,25,26,27,44,45],pll:['T','Y','Ua','Ub','H','Z']};
const withStd=fn=>{const k=scheme;scheme=DEFAULT_SCHEME;try{return fn()}finally{scheme=k}};
const caseSt=a=>applyAlg(SOLVED,invertAlg(a));
const lights=st=>[[18,20],[9,11],[45,47],[36,38]].filter(([a,b])=>st[a]===st[b]).length;
const ollKey=st=>[1,3,5,7].filter(i=>st[i]==='U').length*10+[0,2,6,8].filter(i=>st[i]==='U').length;
function all(){
  if(o.set==='pll')return PLL.map(([n,a])=>({id:'p'+n,name:n+'-perm',a,k:lights(caseSt(a))}));
  return OLL.map(([n,nm,a])=>({id:'o'+n,name:'OLL #'+n,sub:nm,a,k:ollKey(caseSt(a))}))}
function pool(){const l=safeLoad('rk_learned')||{};let a=all();
  if(o.pool==='l4')a=a.filter(c=>o.set==='pll'?L4.pll.includes(c.id.slice(1)):L4.oll.includes(+c.id.slice(1)));
  if(o.pool==='learned')a=a.filter(c=>l[c.id]);return a}
// weight: never seen = 2, else grows with misses and shrinks with hits
// your own average time to recognise a case (correct answers only); slow = clearly above it
const myAvg=()=>{let ms=0,n=0;for(const s of Object.values(stats)){ms+=s.ms;n+=s.ok}return n>=5?ms/n:null};
const weight=c=>{const s=stats[c.id];if(!s)return 2;const a=myAvg(),slow=a&&s.ok?Math.min(2,Math.max(.7,(s.ms/s.ok)/a)):1;return Math.min(8,(1+s.bad*2)/(1+s.ok*.5)*slow)+.2};
function pick(list){const cand=list.filter(c=>!last.includes(c.id));const L=cand.length?cand:list;
  const tot=L.reduce((a,c)=>a+weight(c),0);let r=Math.random()*tot;for(const c of L){r-=weight(c);if(r<=0)return c}return L[L.length-1]}
function next(){
  if(o.set==='f2l')return;if(o.mode==='recall')return nextRecall();
  $('dOpts').className='dopts';$('dAns').innerHTML=$('dSub').textContent='';rc=null;
  const list=pool();
  if(list.length<2){$('dPic').innerHTML='';$('dOpts').innerHTML='';$('dQ').innerHTML=o.pool==='learned'?'ยังติ๊ก "จำได้" ไว้ไม่ถึง 2 เคสในชุดนี้ ไปติ๊กในแท็บสูตรก่อน หรือเลือก "ทั้งหมด"':'เคสไม่พอ';$('dRes').innerHTML='';$('dNext').hidden=true;return}
  cur=pick(list);last=[cur.id,...last].slice(0,Math.min(3,list.length-1));
  const auf=['','U',"U'",'U2'][Math.random()*4|0];
  const st=applyAlg(caseSt(cur.a),auf);
  curSt=st;curAuf=auf;$('dPic').innerHTML=withStd(()=>svgLL(st,o.set));
  // 3 look-alike wrong answers (same headlights / same yellow pattern first), then random
  const others=all().filter(c=>c.id!==cur.id).sort((a,b)=>(Math.abs(a.k-cur.k)-Math.abs(b.k-cur.k))||(Math.random()-.5));
  const near=others.slice(0,6).sort(()=>Math.random()-.5).slice(0,3);
  opts=[cur,...near].sort(()=>Math.random()-.5);
  $('dOpts').innerHTML=opts.map((c,i)=>`<button data-id="${c.id}"><span class="dk">${i+1}</span><span class="dn">${c.name}${c.sub?` <small>${esc(c.sub)}</small>`:''}</span></button>`).join('');
  $('dQ').textContent=o.set==='pll'?'เคส PLL นี้คืออะไร?':'เคส OLL นี้คืออะไร?';
  $('dRes').innerHTML='';$('dNext').hidden=true;answered=false;t0=performance.now()}
window.rkDrillRecolour=()=>{if(!cur||!curSt)return;$('dPic').innerHTML=withStd(()=>svgLL(curSt,o.set,answered&&o.set==='pll'?pllArrows(cur.a,curAuf):null))};
function answer(id){if(answered||!cur)return;answered=true;const ms=performance.now()-t0,ok=id===cur.id;
  const s=stats[cur.id]||(stats[cur.id]={ok:0,bad:0,ms:0});if(ok){s.ok++;s.ms+=ms}else s.bad++;safeStore(DK,stats);
  sess.n++;if(ok){sess.ok++;okToday++;if(okToday===5)window.rkPracticed?.()}
  document.querySelectorAll('#dOpts button').forEach(b=>{b.disabled=true;b.classList.toggle('right',b.dataset.id===cur.id);b.classList.toggle('wrong',b.dataset.id===id&&!ok)});
  if(o.set==='pll')$('dPic').innerHTML=withStd(()=>svgLL(curSt,'pll',pllArrows(cur.a,curAuf)));
  $('dRes').innerHTML=`<p class="${ok?'ok':'bad'}" style="margin:0 0 6px">${ok?`ถูก! ดูออกใน ${(ms/1000).toFixed(1)} วิ`:`ยังไม่ใช่ เคสนี้คือ <b>${cur.name}</b>`}</p>
    <div class="chips">${groupChips(cur.a,m=>`<span style="${withStd(()=>chipStyle(m))}">${mv(m)}</span>`)}</div>
    <button id="dOpen" type="button" style="min-height:36px;padding:4px 12px;font-size:14px">ดูเคสนี้บนลูก 3D</button>`;
  $('dNext').hidden=false;renderStats()}
function renderStats(){
  $('dWeakT').textContent=o.mode==='recall'?'นัดทวนครั้งต่อไป':'เคสที่ควรฝึกเพิ่ม';if(o.mode==='recall')return recallStats();
  $('dScore').innerHTML=`<b>${sess.ok}</b> / ${sess.n} <span class="mute">ข้อรอบนี้${sess.n?` (${Math.round(sess.ok/sess.n*100)}%)`:''}</span>`;
  const rows=pool().map(c=>{const s=stats[c.id]||{ok:0,bad:0,ms:0};const n=s.ok+s.bad;return {c,s,n,acc:n?s.ok/n:null,avg:s.ok?s.ms/s.ok:null}});
  const A=myAvg(),seen=rows.filter(r=>r.n),weak=seen.filter(r=>r.acc<1||(A&&r.avg>A*1.25)).sort((a,b)=>(a.acc-b.acc)||(b.avg-a.avg)).slice(0,6);
  $('dWeak').innerHTML=seen.length?(weak.length?weak.map(r=>`<li><span>${r.c.name}</span><span class="dbar"><i style="width:${Math.round(r.acc*100)}%"></i></span><span class="mute">ถูก ${Math.round(r.acc*100)}%&ensp;${r.avg?(r.avg/1000).toFixed(1)+' วิ':''}</span></li>`).join(''):'<li class="mute">ยังไม่มีเคสที่พลาด เยี่ยมเลย</li>')
    :'<li class="mute">ยังไม่ได้เริ่ม ตอบสักสองสามข้อแล้วจะเห็นว่าเคสไหนต้องฝึกเพิ่ม</li>';
  $('dCover').textContent=`เคยเจอแล้ว ${seen.length} จาก ${rows.length} เคสในชุดนี้`;$('dAvg').textContent=A?`ปกติคุณดูออกในเฉลี่ย ${(A/1000).toFixed(1)} วิ เคสที่ช้ากว่านี้ชัด ๆ หรือตอบผิด จะขึ้นตรงนี้และสุ่มมาบ่อยขึ้น`:'ตอบถูกครบ 5 ข้อก่อน แอปจะรู้ความเร็วปกติของคุณ แล้วจัดเคสที่ช้ากว่าปกติหรือตอบผิดมาไว้ตรงนี้'}
function renderCtl(){
  const sets=[['pll','PLL'],['oll','OLL'],['f2l','หาคู่ F2L']].map(([k,l])=>`<button class="tab" data-set="${k}" aria-selected="${o.set===k}">${l}</button>`).join('');$('dSet').innerHTML=sets;$('fSet').innerHTML=sets;
  $('dMode').innerHTML=[['recall','นึกสูตรเอง'],['name','ทายชื่อเคส']].map(([k,l])=>`<button data-rmode="${k}" aria-pressed="${o.mode===k}">${l}</button>`).join('');
  $('dKeys').innerHTML=o.mode==='recall'?'คีย์ลัด: <b>Space</b> เปิดเฉลย, <b>1-3</b> ตอบว่าจำได้แค่ไหน':'คีย์ลัด: <b>1-4</b> เลือกคำตอบ, <b>Space</b> ข้อต่อไป';
  const f=o.set==='f2l';$('dQuiz').hidden=f;$('fFind').hidden=!f;if(f)window.f2lFindShown?.();
  $('dPool').innerHTML=[['l4','เฉพาะ 4LLL'],['learned','ที่ติ๊กว่าจำได้'],['all','ทั้งหมด']].map(([k,l])=>`<button data-pool="${k}" aria-pressed="${o.pool===k}">${l}</button>`).join('')}
$('drill').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.set){o.set=b.dataset.set;safeStore(PK,o);last=[];renderCtl();next();renderStats();return}
  if(b.dataset.pool){o.pool=b.dataset.pool;safeStore(PK,o);last=[];renderCtl();next();renderStats();return}
  if(b.dataset.rmode){o.mode=b.dataset.rmode;safeStore(PK,o);last=[];sess={ok:0,n:0};renderCtl();next();renderStats();return}
  if(b.dataset.g)return recallDo(b.dataset.g);
  if(b.closest('#dOpts')&&b.dataset.id)return answer(b.dataset.id);
  if(b.id==='dNext')return next();
  if(b.id==='dOpen'){document.querySelector('nav .tab[data-t="algs"]').click();window.refShow(o.set,cur.id);return}
  if(b.id==='dReset'){if(b.dataset.arm){if(o.mode==='recall'){srs={};safeStore(RK,srs)}else{stats={};safeStore(DK,stats)}sess={ok:0,n:0};delete b.dataset.arm;b.textContent='ล้างสถิติ';if(o.mode==='recall')next();renderStats()}else{b.dataset.arm=1;b.textContent='กดอีกครั้งเพื่อยืนยัน';setTimeout(()=>{delete b.dataset.arm;b.textContent='ล้างสถิติ'},3000)}}});
addEventListener('keydown',e=>{if(!$('drill').classList.contains('on')||o.set==='f2l'||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))return;
  if(o.mode==='recall'){if(e.repeat)return;const g=/^[1-3]$/.test(e.key)?$('dOpts').querySelectorAll('button')[+e.key-1]:(e.key===' '||e.key==='Enter')&&$('dOpts').querySelector('button.pri');if(g&&(e.key<'1'||e.key>'3'||answered||rc.rest)){e.preventDefault();g.click()}return}
  if(!answered&&/^[1-4]$/.test(e.key)&&opts[+e.key-1]){e.preventDefault();answer(opts[+e.key-1].id)}
  else if(answered&&(e.key===' '||e.key==='Enter')){e.preventDefault();next()}});

// ----- recall: show the case, the learner turns the algorithm (or thinks it through), opens the answer and says how it went.
// A right answer moves the next review further away: tomorrow, 3 days, 1 week... A miss brings it back in 10 minutes.
const RK='rk_srs',IV=[0,1,3,7,16,35,90],NEW_PER_DAY=2,SOON=6e5;
let srs=safeLoad(RK)||{},rc=null,restT=0; // id -> {lv: step in IV, due, first: day it was started here, nw: was new, miss}
const skip=new Set();
const dayAt=(n=0,t=Date.now())=>{const d=new Date(t);return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n).getTime()};
const known=()=>safeLoad('rk_learned')||{};
const isDue=(c,l=known())=>srs[c.id]?srs[c.id].due<=Date.now():!!l[c.id]; // ticked as learned but never reviewed here: due now
window.rkDueCount=()=>Object.values(srs).filter(e=>e.due<=Date.now()).length;
const inDays=n=>n===1?'พรุ่งนี้':`อีก ${n} วัน`;
const dueText=t=>{const ms=t-Date.now();if(ms<=0)return 'ถึงเวลาแล้ว';if(t<dayAt(1))return `อีก ${Math.max(1,Math.ceil(ms/6e4))} นาที`;return inDays(Math.round((dayAt(0,t)-dayAt())/864e5))};
// what a grade does: 0 = forgot, 1 = slow, 2 = knew it. Extra practice before the date never moves the date further away
function plan(c,g){const e=srs[c.id],lv=e?e.lv:known()[c.id]?1:0;if(g===0)return {lv:0,due:Date.now()+SOON};if(e&&!isDue(c))return {lv,due:e.due};
  const n=g===1?Math.max(1,lv):Math.min(IV.length-1,lv+1);return {lv:n,due:dayAt(IV[n])}}
const rank=c=>{const i=(o.set==='pll'?L4.pll:[44,45,21,22,23,24,25,26,27]).indexOf(o.set==='pll'?c.id.slice(1):+c.id.slice(1));return i<0?99:i};
function nextRecall(want){
  clearTimeout(restT);const list=pool(),l=known(),el=$('dOpts');answered=false;$('dRes').innerHTML=$('dAns').innerHTML='';$('dNext').hidden=true;
  const due=list.filter(c=>isDue(c,l)).sort((a,b)=>(srs[a.id]?.due||0)-(srs[b.id]?.due||0));
  const seen=list.filter(c=>srs[c.id]),fresh=list.filter(c=>!srs[c.id]&&!l[c.id]&&!skip.has(c.id)).sort((a,b)=>rank(a)-rank(b));
  const newToday=Object.values(srs).filter(e=>e.nw&&e.first===dayAt()).length;let c=null,kind='';
  if(due.length){c=due.find(x=>x.id!==last[0])||due[0];kind='due'}
  else if(want==='more'&&seen.length){const s=seen.filter(x=>!last.includes(x.id));c=(s.length?s:seen).sort((a,b)=>(srs[a.id].lv-srs[b.id].lv)||(Math.random()-.5))[0];kind='extra'}
  else if(fresh.length&&(want==='new'||newToday<NEW_PER_DAY)){c=fresh[0];kind='new'}
  if(!c){ // nothing planned right now
    cur=null;rc={rest:true};$('dPic').innerHTML='';const nx=seen.slice().sort((a,b)=>srs[a.id].due-srs[b.id].due)[0];
    $('dQ').textContent=list.length?'ทวนครบแล้ว พักได้เลย':'ยังไม่มีเคสในชุดนี้';
    $('dSub').textContent=!list.length?'ติ๊ก "จำได้" ในแท็บสูตรก่อน หรือเลือกชุดอื่น':nx?`นัดถัดไป: ${nx.name} ${dueText(srs[nx.id].due)}`:'';
    el.className='dopts g1';el.innerHTML=(fresh.length?`<button data-g="new">เรียนเคสใหม่อีก 1 เคส<small>วันนี้เริ่มไปแล้ว ${newToday} เคส แนะนำไม่เกินวันละ ${NEW_PER_DAY}</small></button>`:'')+(seen.length?`<button data-g="more">ฝึกเพิ่ม<small>ไม่เลื่อนวันนัดทวน</small></button>`:'');
    if(nx&&srs[nx.id].due-Date.now()<36e5)restT=setTimeout(()=>{if(rc&&rc.rest&&o.mode==='recall'&&o.set!=='f2l'){next();renderStats()}},srs[nx.id].due-Date.now()+300);
    return}
  cur=c;last=[c.id,...last].slice(0,Math.min(3,Math.max(1,list.length-1)));rc={kind};
  curAuf=kind==='new'?'':['','U',"U'",'U2'][Math.random()*4|0];curSt=applyAlg(caseSt(c.a),curAuf);
  $('dPic').innerHTML=withStd(()=>svgLL(curSt,o.set));
  if(kind==='new'){reveal();return}
  $('dQ').textContent='เคสนี้ใช้สูตรอะไร?';$('dSub').textContent=kind==='extra'?'ฝึกเพิ่ม ไม่เลื่อนวันนัด นึกสูตรให้ออกก่อนแล้วค่อยเปิดเฉลย':'นึกสูตรให้ออก หรือทำบนลูกจริงก่อน แล้วค่อยเปิดเฉลย';
  el.className='dopts g1';el.innerHTML='<button class="pri" data-g="show">เปิดเฉลย</button>';
  $('dRes').innerHTML='<details id="dSetup"><summary class="mute">ตั้งเคสนี้บนลูกจริง</summary><div></div></details>';$('dSetup').addEventListener('toggle',setupReal)}
// turns from a solved cube to the picture. They come from the shortest solver, so they don't give the algorithm away
async function setupReal(){const d=$('dSetup'),box=d.querySelector('div'),c=cur;if(!d.open||box.innerHTML)return;box.innerHTML='<p class="mute">กำลังคิดท่า…</p>';
  let st=curSt;if(o.set==='oll')st=applyAlg(applyAlg(applyAlg(SOLVED,invertAlg(PLL[Math.random()*PLL.length|0][1])),invertAlg(c.a)),curAuf);
  const sol=await window.rkShortest(st);if(cur!==c||!d.isConnected)return;
  box.innerHTML=sol?`<p class="mute">ใช้ลูกที่แก้เสร็จแล้ว ถือเหลืองบน เขียวหน้า แล้วบิดตามนี้</p><div class="chips">${tokens(invertAlg(sol)).map(m=>`<span style="${withStd(()=>chipStyle(m))}">${mv(m)}</span>`).join('')}</div>`:'<p class="mute">เบราว์เซอร์นี้คิดท่าตั้งเคสไม่ได้</p>'}
// turn of the top layer that brings the shown picture into the position the algorithm starts from
function preTurn(){for(const u of ['','U',"U'",'U2']){const s=applyAlg(applyAlg(curSt,u),cur.a);if(o.set==='oll'?s.slice(0,9).every(x=>x==='U'):['','U',"U'",'U2'].some(v=>applyAlg(s,v).join()===SOLVED.join()))return u}return ''}
function reveal(){answered=true;const nw=rc.kind==='new',el=$('dOpts'),pre=preTurn();$('dRes').innerHTML='';
  if(o.set==='pll')$('dPic').innerHTML=withStd(()=>svgLL(curSt,'pll',pllArrows(cur.a,curAuf)));
  $('dQ').textContent=nw?`เคสใหม่วันนี้: ${cur.name}`:cur.name;$('dSub').textContent=nw?'ทำสูตรนี้บนลูกจริงช้า ๆ สัก 5 รอบ แล้วลองทำโดยไม่ดู':'ตรงกับที่นึกไว้ไหม ตอบตามจริง นัดทวนจะได้พอดี';
  $('dAns').innerHTML=`<div class="chips">${groupChips(cur.a,m=>`<span style="${withStd(()=>chipStyle(m))}">${mv(m)}</span>`,pre)}</div><p style="text-align:center;margin:8px 0 0"><button id="dOpen" type="button" style="min-height:36px;padding:4px 12px;font-size:14px">ดูเคสนี้บนลูก 3D</button></p>`;
  el.className='dopts g3';const t=g=>dueText(plan(cur,g).due);
  el.innerHTML=nw?`<button class="pri" data-g="start">ลองแล้ว<small>ทวนในอีก 10 นาที</small></button><button data-g="know">จำได้อยู่แล้ว<small>ทวนพรุ่งนี้</small></button><button data-g="skip">ข้ามไปก่อน<small>ขอเคสอื่น</small></button>`
    :`<button data-g="0">จำไม่ได้<small>ทวน${t(0)}</small></button><button data-g="1">จำได้แต่ช้า<small>ทวน${t(1)}</small></button><button class="gr" data-g="2">จำได้ทันที<small>ทวน${t(2)}</small></button>`}
function recallDo(g){
  if(g==='show')return reveal();
  if(g==='more'||g==='new'){nextRecall(g);return renderStats()}
  if(!cur)return;const id=cur.id,e=srs[id]||{first:dayAt(),miss:0},more=rc.kind==='extra';
  if(g==='skip')skip.add(id);
  else{const p=g==='start'?{lv:0,due:Date.now()+SOON}:g==='know'?{lv:1,due:dayAt(1)}:plan(cur,+g);
    if(g==='start')e.nw=1;if(g==='0')e.miss++;srs[id]={...e,...p};safeStore(RK,srs);
    if(/^[0-2]$/.test(g)){sess.n++;if(g!=='0'){sess.ok++;okToday++;if(okToday===5)window.rkPracticed?.()}
      if(g!=='0'&&p.lv>=3&&window.rkMarkLearned?.(id))window.rkToast?.(`จำ ${cur.name} ข้ามหลายวันได้แล้ว ติ๊กว่าจำได้ให้`,'check')}}
  nextRecall(more?'more':'');renderStats()}
function recallStats(){const list=pool(),l=known(),n=list.filter(c=>isDue(c,l)).length;
  $('dScore').innerHTML=`<b>${sess.ok}</b> / ${sess.n} <span class="mute">เคสที่จำได้ในรอบนี้</span>`;
  $('dCover').textContent=n?`ถึงเวลาทวน ${n} เคส`:'ไม่มีเคสที่ค้างทวน';$('dAvg').textContent='';
  const rows=list.filter(c=>srs[c.id]).sort((a,b)=>srs[a.id].due-srs[b.id].due).slice(0,8);
  $('dWeak').innerHTML=rows.length?rows.map(c=>`<li><span>${c.name}</span><span class="dbar"><i style="width:${srs[c.id].lv/(IV.length-1)*100}%"></i></span><span class="mute">${dueText(srs[c.id].due)}</span></li>`).join(''):'<li class="mute">ยังไม่มีนัด เริ่มจากเคสที่เห็นอยู่ได้เลย</li>'}
let started=false;
window.drillShown=()=>{if(!started){started=true;renderCtl();next()}else if(o.set==='f2l')window.f2lFindShown?.();else if(rc&&rc.rest)next();renderStats()};
}
