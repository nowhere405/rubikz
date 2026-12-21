{
// ===== Case recognition drill: see a PLL/OLL case, pick the right one. Missed cases come back more often. =====
const DK='rk_drill',PK='rk_drill_opts';
let stats=safeLoad(DK)||{};             // id -> {ok,bad,ms (sum of correct recognition times)}
let o={set:'pll',pool:'l4',...(safeLoad(PK)||{})};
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
  if(o.set==='f2l')return;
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
    <div class="chips">${tokens(cur.a).map(m=>`<span style="${withStd(()=>chipStyle(m))}">${mv(m)}</span>`).join('')}</div>
    <button id="dOpen" type="button" style="min-height:36px;padding:4px 12px;font-size:14px">ดูเคสนี้บนลูก 3D</button>`;
  $('dNext').hidden=false;renderStats()}
function renderStats(){
  $('dScore').innerHTML=`<b>${sess.ok}</b> / ${sess.n} <span class="mute">ข้อรอบนี้${sess.n?` (${Math.round(sess.ok/sess.n*100)}%)`:''}</span>`;
  const rows=pool().map(c=>{const s=stats[c.id]||{ok:0,bad:0,ms:0};const n=s.ok+s.bad;return {c,s,n,acc:n?s.ok/n:null,avg:s.ok?s.ms/s.ok:null}});
  const A=myAvg(),seen=rows.filter(r=>r.n),weak=seen.filter(r=>r.acc<1||(A&&r.avg>A*1.25)).sort((a,b)=>(a.acc-b.acc)||(b.avg-a.avg)).slice(0,6);
  $('dWeak').innerHTML=seen.length?(weak.length?weak.map(r=>`<li><span>${r.c.name}</span><span class="dbar"><i style="width:${Math.round(r.acc*100)}%"></i></span><span class="mute">ถูก ${Math.round(r.acc*100)}%&ensp;${r.avg?(r.avg/1000).toFixed(1)+' วิ':''}</span></li>`).join(''):'<li class="mute">ยังไม่มีเคสที่พลาด เยี่ยมเลย</li>')
    :'<li class="mute">ยังไม่ได้เริ่ม ตอบสักสองสามข้อแล้วจะเห็นว่าเคสไหนต้องฝึกเพิ่ม</li>';
  $('dCover').textContent=`เคยเจอแล้ว ${seen.length} จาก ${rows.length} เคสในชุดนี้`;$('dAvg').textContent=A?`ปกติคุณดูออกในเฉลี่ย ${(A/1000).toFixed(1)} วิ เคสที่ช้ากว่านี้ชัด ๆ หรือตอบผิด จะขึ้นตรงนี้และสุ่มมาบ่อยขึ้น`:'ตอบถูกครบ 5 ข้อก่อน แอปจะรู้ความเร็วปกติของคุณ แล้วจัดเคสที่ช้ากว่าปกติหรือตอบผิดมาไว้ตรงนี้'}
function renderCtl(){
  const sets=[['pll','PLL'],['oll','OLL'],['f2l','หาคู่ F2L']].map(([k,l])=>`<button class="tab" data-set="${k}" aria-selected="${o.set===k}">${l}</button>`).join('');$('dSet').innerHTML=sets;$('fSet').innerHTML=sets;
  const f=o.set==='f2l';$('dQuiz').hidden=f;$('fFind').hidden=!f;if(f)window.f2lFindShown?.();
  $('dPool').innerHTML=[['l4','เฉพาะ 4LLL'],['learned','ที่ติ๊กว่าจำได้'],['all','ทั้งหมด']].map(([k,l])=>`<button data-pool="${k}" aria-pressed="${o.pool===k}">${l}</button>`).join('')}
$('drill').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.set){o.set=b.dataset.set;safeStore(PK,o);last=[];renderCtl();next();renderStats();return}
  if(b.dataset.pool){o.pool=b.dataset.pool;safeStore(PK,o);last=[];renderCtl();next();renderStats();return}
  if(b.closest('#dOpts')&&b.dataset.id)return answer(b.dataset.id);
  if(b.id==='dNext')return next();
  if(b.id==='dOpen'){document.querySelector('nav .tab[data-t="algs"]').click();window.refShow(o.set,cur.id);return}
  if(b.id==='dReset'){if(b.dataset.arm){stats={};safeStore(DK,stats);sess={ok:0,n:0};delete b.dataset.arm;b.textContent='ล้างสถิติฝึกจำ';renderStats()}else{b.dataset.arm=1;b.textContent='กดอีกครั้งเพื่อยืนยัน';setTimeout(()=>{delete b.dataset.arm;b.textContent='ล้างสถิติฝึกจำ'},3000)}}});
addEventListener('keydown',e=>{if(!$('drill').classList.contains('on')||o.set==='f2l'||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))return;
  if(!answered&&/^[1-4]$/.test(e.key)&&opts[+e.key-1]){e.preventDefault();answer(opts[+e.key-1].id)}
  else if(answered&&(e.key===' '||e.key==='Enter')){e.preventDefault();next()}});
let started=false;
window.drillShown=()=>{if(!started){started=true;renderCtl();next()}else if(o.set==='f2l')window.f2lFindShown?.();renderStats()};
}
