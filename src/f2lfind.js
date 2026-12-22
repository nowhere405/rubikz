{
// ===== F2L pair finder: cross is done, tap the corner + edge of the pair that is quickest to insert =====
const FK='rk_f2lfind',FO='rk_f2lfind_opts';
let fst=safeLoad(FK)||{n:0,best:0,ms:0};
let fo={left:'4',...(safeLoad(FO)||{})};
const YR=['','y','y2',"y'"],AUF=['','U','U2',"U'"];
const ctr=f=>FACES.indexOf(f)*9+4;
const posIdx=(x,y,z)=>STK.findIndex(s=>s.p.join()===[x,y,z].join());
const okAt=(st,x,y,z)=>CUBIE[posIdx(x,y,z)].every(j=>st[j]===st[ctr(STK[j].f)]);
const SLP=[[1,1],[1,-1],[-1,-1],[-1,1]];            // FR, RB, BL, LF (same order as CF.PAIRS)
const slotOK=(st,k)=>okAt(st,SLP[k][0],-1,SLP[k][1])&&okAt(st,SLP[k][0],0,SLP[k][1]);
const crossOK=st=>[[0,1],[1,0],[0,-1],[-1,0]].every(([x,z])=>okAt(st,x,-1,z));
const cn=f=>STDNAME[DEFAULT_SCHEME[f]];
const dot=f=>`<i class="fdot" style="background:${hex(dispRGB(DEFAULT_SCHEME[f]))}"></i>`;
const pairName=i=>{const P=CF.PAIRS[i];return `${cn(P.a)}-${cn(P.b)}`};
const pairDots=i=>{const P=CF.PAIRS[i];return dot('D')+dot(P.a)+dot(P.b)};
const setEq=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
const colsOf=(st,si)=>CUBIE[si].map(j=>st[j]);
// which F2L pair a tapped sticker belongs to
function pieceAt(st,si){const c=colsOf(st,si);if(c.length<2)return {kind:'centre'};
  if(c.includes('U'))return {kind:'top'};
  if(c.length===2&&c.includes('D'))return {kind:'cross'};
  const i=CF.PAIRS.findIndex(P=>setEq(c,c.length===3?['D',P.a,P.b]:[P.a,P.b]));
  return {kind:c.length===3?'corner':'edge',pair:i}}
function cubieOf(st,cols){const i=STK.findIndex((s,k)=>CUBIE[k][0]===k&&setEq(colsOf(st,k),cols));return i}
// where a piece sits, in words
function whereIs(st,cols){const k=cubieOf(st,cols),p=STK[k].p;if(p[1]===1)return 'ชั้นบน';
  const s=SLP.findIndex(([x,z])=>x===p[0]&&z===p[2]);if(s<0)return 'ชั้นล่าง';
  const own=CF.PAIRS.findIndex(P=>setEq(cols.filter(c=>c!=='D'),[P.a,P.b]))===s;
  return own?(okAt(st,...p)?'อยู่ในช่องของมันเอง หันถูกแล้ว':'อยู่ในช่องของมันเอง แต่หันผิด'):`ติดอยู่ในช่อง ${pairName(s)}`}
// state seen with pair i's slot turned to the front-right, re-lettered so the centres read standard again
function turned(st,i){const s=applyAlg(st,YR[i]);const m={};for(const f of FACES)m[s[ctr(f)]]=f;
  const rs={};for(const f of FACES)rs[f]=DEFAULT_SCHEME[s[ctr(f)]];return {rel:s.map(c=>m[c]),rs}}
function plan(st,done,i){const {rel,rs}=turned(st,i);const d2=done.map(d=>(d-i+4)%4);
  let L=null;for(const u of AUF)F2L.forEach(([g,a],k)=>{const s2=applyAlg(rel,u+' '+a);
    if(crossOK(s2)&&slotOK(s2,0)&&d2.every(d=>slotOK(s2,d))){const n=(u?1:0)+tokens(a).length;if(!L||n<L.n)L={k,u,a,n}}});
  const O=CF.f2lStep(rel,d2,0).moves;
  const useLib=!!L; // a known F2L case reads easier than a shorter search result
  const moves=useLib?tokens((L.u+' '+L.a).trim()):O;
  const P=CF.PAIRS[i];
  return {i,rs,useLib,lib:L,moves,n:moves.length,rot:YR[i],
    cw:whereIs(st,['D',P.a,P.b]),ew:whereIs(st,[P.a,P.b])}}
function gen(){let s=SOLVED,last='';const F='URFDLB';
  for(let k=0;k<25;k++){let f;do f=F[Math.random()*6|0];while(f===last);last=f;s=applyMove(s,f+["","'","2"][Math.random()*3|0])}
  s=applyAlg(s,CF.crossSolve(s).join(' '));
  if(fo.left==='mix'){const want=1+(Math.random()*4|0);let done=[0,1,2,3].filter(i=>CF.isPairDone(s,i));
    while(4-done.length>want){const r=CF.f2lStep(s,done);s=applyAlg(s,r.moves.join(' '));done=[0,1,2,3].filter(i=>CF.isPairDone(s,i))}}
  return applyMove(s,AUF[Math.random()*4|0]||'U')}

// ---------- views ----------
const V1=new Player($('fCv1'),true),V2=new Player($('fCv2'),true);
for(const [V,y] of [[V1,-0.62],[V2,-0.62+Math.PI]]){V.scheme=DEFAULT_SCHEME;V.pick=true;V.yaw=y;V.pitch=0.5}
const SP=new Player($('fCvS'));SP.scheme=DEFAULT_SCHEME;
let st=null,done=[],plans=[],sel={corner:null,edge:null},answered=false,t0=0,okToday=0,sess={ok:0,n:0},hint=false;
let show=null,moves=[],mi=0,busy=false,playing=false,start=null;
const views=()=>{for(const V of [V1,V2]){V.st=st;V.resize()}};
function markPieces(){const m={};const put=(cols,col)=>{const k=cubieOf(st,cols);if(k>=0)for(const j of CUBIE[k])m[j]=col};
  if(hint&&!answered)for(let i=0;i<4;i++)if(!done.includes(i))put(['D',CF.PAIRS[i].a,CF.PAIRS[i].b],'#ffffff');
  if(sel.corner!=null)put(['D',CF.PAIRS[sel.corner].a,CF.PAIRS[sel.corner].b],'#ffd60a');
  if(sel.edge!=null)put([CF.PAIRS[sel.edge].a,CF.PAIRS[sel.edge].b],'#ffd60a');
  if(answered&&show!=null){const P=CF.PAIRS[show];put(['D',P.a,P.b],'#3ddc84');put([P.a,P.b],'#3ddc84')}
  V1.mark=V2.mark=m;V1.draw();V2.draw()}
const msg=(h,cls='')=>{$('fMsg').className=cls;$('fMsg').innerHTML=h};
function next(){st=gen();done=[0,1,2,3].filter(i=>CF.isPairDone(st,i));
  plans=[0,1,2,3].filter(i=>!done.includes(i)).map(i=>plan(st,done,i)).sort((a,b)=>a.n-b.n);
  sel={corner:null,edge:null};answered=false;show=null;
  $('fRes').innerHTML='';$('fSol').hidden=true;$('fNext').hidden=true;$('fReveal').hidden=false;
  $('fQ').textContent=plans.length>1?`เหลือ ${plans.length} คู่ คู่ไหนใส่ง่ายที่สุด?`:'เหลือคู่เดียว หามุมกับขอบของมันให้เจอ';
  msg('แตะ<b>มุม</b> (ชิ้นที่มีสีขาว) แล้วแตะ<b>ขอบ</b>ที่สีตรงกับมุมนั้น จะแตะในภาพไหนก็ได้');
  views();markPieces();t0=performance.now()}
function tap(si){if(answered||si<0)return;const p=pieceAt(st,si);
  if(p.kind==='centre')return msg('นั่นคือเซ็นเตอร์ ใช้ดูว่าช่องของคู่อยู่ตรงไหน ลองแตะมุมหรือขอบ');
  if(p.kind==='top')return msg('ชิ้นนี้มี<b>สีเหลือง</b> เป็นของชั้นบน ข้ามไปได้เลย','bad');
  if(p.kind==='cross')return msg('ชิ้นนี้คือขอบกากบาทขาว เสร็จแล้ว','bad');
  if(done.includes(p.pair))return msg(`คู่ ${pairName(p.pair)} เข้าที่แล้ว เลือกคู่อื่น`,'bad');
  sel[p.kind]=p.pair;
  if(sel.corner!=null&&sel.edge!=null){
    if(sel.corner!==sel.edge){const c=sel.corner,e=sel.edge;sel[p.kind==='corner'?'edge':'corner']=null;markPieces();
      return msg(`ยังไม่ใช่คู่กัน มุมคือ ${pairDots(c)} <b>${pairName(c)}</b> แต่ขอบคือ <b>${pairName(e)}</b> ต้องหาขอบที่มีสี${cn(CF.PAIRS[c].a)}กับสี${cn(CF.PAIRS[c].b)}`,'bad')}
    markPieces();return answer(sel.corner)}
  markPieces();
  const P=CF.PAIRS[p.pair];
  msg(p.kind==='corner'?`มุม ${pairDots(p.pair)} <b>${pairName(p.pair)}</b> ทีนี้หาขอบที่มีสี${cn(P.a)}กับ${cn(P.b)} (ไม่มีเหลือง)`:`ขอบ <b>${pairName(p.pair)}</b> ทีนี้หามุมที่มีสีขาว+${cn(P.a)}+${cn(P.b)}`)}
function answer(pick){answered=true;const ms=performance.now()-t0;const min=plans[0].n;
  const mine=pick==null?null:plans.find(p=>p.i===pick);
  const best=mine&&mine.n===min,okish=mine&&mine.n<=min+2;
  if(pick!=null){fst.n++;sess.n++;if(best){fst.best++;sess.ok++;fst.ms+=ms;okToday++;if(okToday===5)window.rkPracticed?.()}safeStore(FK,fst)}
  if(pick==null)msg('เฉลย: คู่ที่ใส่ง่ายสุดมีกรอบสีเขียว');
  else if(best)msg(`ถูก! คู่ ${pairName(pick)} ใส่ได้ใน ${mine.n} ท่า หาเจอใน ${(ms/1000).toFixed(1)} วิ`,'ok');
  else msg(`หาคู่เจอแล้ว แต่${okish?'ยังมีคู่ที่เร็วกว่านิดหน่อย':'มีคู่ที่ง่ายกว่านี้'} (กรอบสีเขียว)`,okish?'':'bad');
  const rows=plans.map(p=>`<button class="frow2${p.i===pick?' mine':''}" data-show="${p.i}"><span class="fdots">${pairDots(p.i)}</span><span><b>${pairName(p.i)}</b>${p.n===min?' <span class="ok">ง่ายสุด</span>':''}<br><small class="mute">มุม: ${p.cw}<br>ขอบ: ${p.ew}</small></span><span class="fn">${p.n} ท่า</span></button>`).join('');
  $('fRes').innerHTML=`<h3 style="margin:10px 0 6px">ทุกคู่ที่เหลือ (แตะเพื่อดูวิธีใส่)</h3>${rows}`;
  $('fNext').hidden=false;$('fReveal').hidden=true;renderScore();
  showSol(mine&&!best?plans[0].i:(pick??plans[0].i))}
const withS=(rs,fn)=>{const k=scheme;scheme=rs;try{return fn()}finally{scheme=k}};
function showSol(i){show=i;markPieces();const p=plans.find(q=>q.i===i);const P=CF.PAIRS[i];
  document.querySelectorAll('#fRes [data-show]').forEach(b=>b.classList.toggle('sel',+b.dataset.show===i));
  moves=[...(p.rot?[p.rot]:[]),...p.moves];mi=0;start=st;stopPlay();
  SP.maskFn=s=>STK.map((x,k)=>{const c=colsOf(s,k);if(c.length<2)return false;
    return !(setEq(c,['D',P.a,P.b])||setEq(c,[P.a,P.b])||(c.length===2&&c.includes('D'))||done.some(d=>setEq(c,['D',CF.PAIRS[d].a,CF.PAIRS[d].b])||setEq(c,[CF.PAIRS[d].a,CF.PAIRS[d].b])))});
  SP.set(st);
  const how=p.useLib?`สูตร F2L <b>#${p.lib.k+1}</b> (${F2LG[F2L[p.lib.k][0]]})${p.lib.u?' หมุนบนก่อน 1 ท่าให้ตรงเคส':''}`:'ชิ้นติดอยู่ในช่องอื่น ต้องดึงออกก่อน แอปหาทางที่สั้นที่สุดให้';
  $('fSolT').innerHTML=`${pairDots(i)} คู่ ${pairName(i)} <span class="mute">${p.n} ท่า</span>`;
  $('fSolHow').innerHTML=(p.rot?`<p style="margin:0 0 4px">1. หมุนทั้งลูกให้<b>หน้าสี${cn(P.a)}</b>หันเข้าหาตัว (เหลืองยังอยู่บน) ช่องเป้าหมายจะอยู่ขวามือ</p><p style="margin:0">2. ${how}</p>`:`<p style="margin:0">ช่องนี้อยู่ขวามือพอดี ไม่ต้องหมุนทั้งลูก<br>${how}</p>`);
  const ch=m=>`<span style="${'xyz'.includes(m[0])?'':withS(p.rs,()=>chipStyle(m))}">${mv(m)}</span>`;
  const tag=(m,j)=>ch(m).replace('<span ',`<span data-j="${j}" `);
  $('fChips').innerHTML=p.useLib?groupChips(p.lib.a,tag,[p.rot,p.lib.u].filter(Boolean).join(' '),'',TRIG_F2L):groupChips(moves.join(' '),tag,'','',TRIG_F2L);
  $('fSol').hidden=false;SP.resize();upd()}
function upd(){const p=plans.find(q=>q.i===show);
  document.querySelectorAll('#fChips span[data-j]').forEach(s=>{const j=+s.dataset.j;s.className=j<mi-1?'done':j===mi-1?'cur':''});
  const m=moves[mi-1];
  $('fStep').innerHTML=!mi?`${moves.length} ท่า กด "ท่าถัดไป" หรือ "เล่นทั้งหมด"`:
    `ท่าที่ ${mi}/${moves.length}: <b>${'xyz'.includes(m[0])?explain(m).t:withS(p.rs,()=>explain(m).t)}</b>`;
  $('fBack').disabled=!mi||busy;$('fFwd').disabled=mi>=moves.length}
const dur=()=>650;
async function fwd(){if(busy||mi>=moves.length)return;busy=true;mi++;upd();await SP.play(moves[mi-1],dur());busy=false;upd()}
async function back(){if(busy||!mi)return;busy=true;const m=moves[mi-1];mi--;upd();await SP.play(invertAlg(m),dur()*.7);busy=false;upd()}
function stopPlay(){playing=false;$('fPlay').textContent='▶ เล่นทั้งหมด'}
async function playAll(){playing=true;$('fPlay').textContent='⏸ หยุด';while(busy)await new Promise(r=>setTimeout(r,30));
  if(mi>=moves.length){mi=0;SP.set(start);upd();await new Promise(r=>setTimeout(r,400))}
  while(playing&&mi<moves.length){await fwd();if(playing)await new Promise(r=>setTimeout(r,250))}stopPlay()}
function renderScore(){$('fScore').innerHTML=`<b>${sess.ok}</b> / ${sess.n} <span class="mute">ข้อรอบนี้</span>`;
  $('fAll').textContent=fst.n?`ทั้งหมด ${fst.n} ข้อ เลือกคู่ที่ง่ายสุดได้ ${Math.round(fst.best/fst.n*100)}%${fst.best?`, เฉลี่ย ${(fst.ms/fst.best/1000).toFixed(1)} วิ`:''}`:''}
function renderOpts(){$('fLeft').innerHTML=[['4','เหลือ 4 คู่'],['mix','สุ่ม 1-4 คู่']].map(([k,l])=>`<button data-left="${k}" aria-pressed="${fo.left===k}">${l}</button>`).join('')+
  `<button data-hint="1" aria-pressed="${hint}">ใบ้: ชี้มุมทั้งหมด</button>`}
for(const V of [V1,V2])V.cv.addEventListener('click',e=>{const r=V.cv.getBoundingClientRect();tap(V.hitAt(e.clientX-r.left,e.clientY-r.top))});
$('fFind').addEventListener('click',e=>{const b=e.target.closest('button,[data-j]');if(!b)return;
  if(b.dataset.left){fo.left=b.dataset.left;safeStore(FO,fo);renderOpts();next();return}
  if(b.dataset.hint){hint=!hint;renderOpts();markPieces();return}
  if(b.dataset.show!=null&&answered){showSol(+b.dataset.show);return}
  if(b.dataset.j!=null&&!busy){stopPlay();mi=+b.dataset.j+1;let s=start;for(let j=0;j<mi;j++)s=applyMove(s,moves[j]);SP.set(s);upd();return}
  if(b.id==='fNext')return next();
  if(b.id==='fReveal'){if(!answered)answer(null);return}
  if(b.id==='fFwd'){stopPlay();fwd()}if(b.id==='fBack'){stopPlay();back()}
  if(b.id==='fPlay')playing?stopPlay():playAll();
  if(b.id==='fRestart'){stopPlay();if(!busy){mi=0;SP.set(start);upd()}}});
addEventListener('keydown',e=>{if(!$('drill').classList.contains('on')||$('fFind').hidden||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))return;
  if(answered&&e.key==='Enter'){e.preventDefault();next()}
  else if(answered){const d=stepKey(e);if(!d||e.key==='Control')return;e.preventDefault();stopPlay();if(d>0){document.activeElement?.blur?.();fwd()}else back()}});
let began=false;
window.f2lFindShown=()=>{if(!began){began=true;renderOpts();next()}else{views();markPieces()}renderScore();if(show!=null)SP.resize()};
}
