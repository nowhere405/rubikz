// ===== Algorithm book: brackets, spare algorithms, your own algorithm per case, easy/hard notes =====
// The chosen algorithm is written into OLL / PLL themselves, so every tab (list, player, solver, drill) uses it.
const ALG_DEF={};OLL.forEach(c=>ALG_DEF['o'+c[0]]=c[2]);PLL.forEach(c=>ALG_DEF['p'+c[0]]=c[1]);
// spare algorithms, sorted to their case and verified by tools/checkalgs.js
const ALTS={
o1:["R U B' R B R2 U' R' F R F'"],
o2:["F R U R' U' S R U R' U' f'", "r U r' U2 R U2 R' U2 r U' r'"],
o3:["r' R2 U R' U r U2 r' U M'", "R' F2 R2 U2 R' F R U2 R2 F2 R"],
o4:["M U' r U2 r' U' R U' R' M'", "R' F2 R2 U2 R' F' R U2 R2 F2 R"],
o5:["l' U2 L U L' U l", "R' F2 r U r' F R"],
o6:["l U2 L' U' L U' l'", "F U' R2 D R' U' R D' R2 U F'"],
o7:["F R' F' R U2 R U2 R'", "L' U2 L U2 L F' L' F"],
o8:["r' U' R U' R' U2 r", "R U2 R' U2 R' F R F'"],
o9:["R U2 R' U' S' R U' R' S", "R' U' R U' R' U R' F R F' U R"],
o10:["F U F' R' F R U' R' F' R", "f R U R' U' f' U R U R' U R U2 R'"],
o11:["r' R2 U R' U R U2 R' U M'"],
o12:["F R U R' U' F' U F R U R' U' F'"],
o13:["F U R U2 R' U' R U R' F'", "r U' r' U' r U r' F' U F"],
o14:["F' U' r' F r2 U r' U' r' F r"],
o15:["r' U' M' U' R U r' U r", "R' F' R L' U' L U R' F R"],
o16:["r U M U R' U' r U' r'"],
o17:["F R' F' R U S' R U' R' S", "F R' F' R2 r' U R U' R' U' M'"],
o18:["F R' F' R U2 F R' F' R U' R U' R'", "R U2 R2 F R F' U2 M' U R U' r'"],
o19:["S' R U R' S U' R' F R F'", "R' U2 F R U R' U' F2 U2 F R"],
o20:["S' R U R' S U' M' U R U' r'", "M' U2 M U2 M' U M U2 M' U2 M"],
o21:["R U R' U R U' R' U R U2 R'", "R' U' R U' R' U R U' R' U2 R"],
o22:["f R U R' U' f' F R U R' U' F'", "R' U2 R2 U R2 U R2 U2 R'"],
o23:["R2 D R' U2 R D' R' U2 R'", "R U R' U' R U' R' U2 R U' R' U2 R U R'"],
o24:["R' F' r U R U' r' F", "R U R D R' U' R D' R2"],
o25:["F R' F' r U R U' r'", "R U2 R D R' U2 R D' R2"],
o26:["R' U' R U' R' U2 R", "L' U R U' L U R'"],
o27:["R' U2 R U R' U R", "L U L' U L U2 L'"],
o28:["r U R' U' r' R U R U' R'", "M' U M U2 M' U M"],
o29:["M U R U R' U' R' F R F' M'", "r2 D' r U r' D r2 U' r' U' r"],
o30:["F U R U2 R' U' R U2 R' U' F'", "R2 U R' B' R U' R2 U R B R'"],
o31:["S' L' U' L U L F' L' f"],
o32:["S R U R' U' R' F R f'", "R U B' U' R' U R B R'"],
o33:["F R U' R' U R U R' F'"],
o34:["R U R' U' B' R' F R F' B", "f R f' U' r' U' R U M'"],
o35:["f R U R' U' f' R U R' U R U2 R'"],
o36:["R' U' R U' R' U R U R B' R' B"],
o37:["R' F R F' U' F' U F", "F' L F L' U' L' U L"],
o39:["R U R' F' U' F U R U2 R'", "f' r U r' U' r' F r S"],
o40:["f R' F' R U R U' R' S'"],
o43:["R' U' F' U F R", "f' L' U' L U f"],
o44:["f R U R' U' f'"],
o46:["R' F' U' F R U' R' U2 R"],
o47:["F' L' U' L U L' U' L U F"],
o49:["l U' l2 U l2 U l2 U' l", "R B' R2 F R2 B R2 F' R"],
o50:["R' F R2 B' R2 F' R2 B R'"],
o51:["f R U R' U' R U R' U' f'"],
o52:["R' F' U' F U' R U R' U R"],
o53:["r' U2 R U R' U' R U R' U r", "r' U' R U' R' U R U' R' U2 r"],
o54:["r U R' U R U' R' U R U2 r'"],
o55:["R U2 R2 U' R U' R' U2 F R F'", "R' F U R U' R2 F' R2 U R' U' R"],
o56:["r U r' U R U' R' U R U' R' r U' r'", "F R U R' U' R F' r U R' U' r'"],
o57:["R U' R' S' R U R' S", "M' U M' U M' U2 M U M U M"],
pAa:["l' U R' D2 R U' R' D2 R2 x'", "x' R' D R' U2 R D' R' U2 R2 x"],
pAb:["x' R2 U2 R D R' U2 R D' R x", "R B' R F2 R' B R F2 R2"],
pE:["R' U' R' D' R U' R' D R U R' D' R U R' D R2"],
pF:["R' U R U' R2 F' U' F U R F R' F' R2"],
pGa:["R2 u R' U R' U' R u' R2 F' U F", "R2 U R' U R' U' R U' R2 D U' R' U R D'"],
pGb:["F' U' F R2 u R' U R U' R u' R2"],
pGc:["R2 U' R U' R U R' U R2 D' U R U' R' D", "R2 F2 R U2 R U2 R' F R U R' U' R' F R2"],
pGd:["R U R' F2 D' L U' L' U L' D F2"],
pH:["R2 U2 R U2 R2 U2 R2 U2 R U2 R2"],
pJa:["R' U L' U2 R U' R' U2 R L", "R U' L' U R' U2 L U' L' U2 L"],
pJb:["r' F R F' r U2 R' U R U2 R'", "R U2 R' U' R U2 L' U R' U' L"],
pNa:["L U' R U2 L' U R' L U' R U2 L' U R'"],
pNb:["r' D' F r U' r' F' D r2 U r' U' r' F r F'"],
pRa:["R U R' F' R U2 R' U2 R' F R U R U2 R'"],
pRb:["R' U2 R U2 R' F R U R' U' R' F' R2", "R' U2 R' D' R U' R' D R U R U' R' U' R"],
pT:["R2 U R2 U' R2 U' D R2 U' R2 U R2 D'"],
pUa:["R U' R U R U R U' R' U' R2", "R2 U' R' U' R U R U R U' R"],
pUb:["R' U R' U' R' U' R' U R U R2", "R2 U R U R' U' R' U' R' U R'"],
pV:["R' U R' U' y R' F' R2 U' R' U R' F R F y'", "R U' R U R' D R D' R U' D R2 U R2 D' R2"],
pY:["F R' F R2 U' R' U' R U R' F' R U R' U' F'"],
pZ:["R' U' R U' R U R U' R' U R U R2 U' R'"],
};
const TRIGGERS=["F R U R' U' F'","f R U R' U' f'","F U R U' R' F'","R U R' U'","U R U' R'","R' F R F'","F R' F' R","R U R' U","R U' R' U'","R U' R' U","R U2 R' U'","R' U2 R U","R' U R U'","R' U' R U'","R' U R' U'","R U2 R'","R' U2 R","R U R'","R U' R'","R' U' R","R' U R","r U R' U'","r' U' R U","r' U' r","r U r'","r U' r'","r' U r","r' F R F'","r U R' U","r' U' R U'","r U2 r'","r' U2 r","F' U' F","F U F'","F' U F","F U' F'","L' U' L U'","L U L' U","L' U' L U","L' U' L","L U L'","L U' L'","L' U L","L U2 L'","L' U2 L","L F' L' F","F' L F L'","R B' R' B","B' R' B R","l' U' L U'","l U L' U"].map(s=>s.split(' ')).sort((a,b)=>b.length-a.length);
// F2L reads as "take out / insert" steps, so U turns between them stay outside the brackets
const TRIG_F2L=["R' F R F'","F R' F' R","F R2 F' R'","R U R'","R U' R'","R U2 R'","R' U R","R' U' R","R' U2 R","F' U F","F' U' F","F' U2 F","F U R U' R' F'","F R U R' U' F'"].map(s=>s.split(' ')).sort((a,b)=>b.length-a.length);
// brackets set by hand where the usual finger rhythm is not one of the triggers above
const BRK={};for(const a of ["(R U R' U') R' F (R2 U' R' U') (R U R' F')","(M2 U M) U2 (M' U M2)","(M2 U' M) U2 (M' U' M2)","(M2 U M2) U2 (M2 U M2)","(M' U M2) (U M2 U) (M' U2 M2)","R U2 (R2 U') (R2 U') R2 U2 R","R' U2 (R2 U) (R2 U) R2 U2 R'","R2 D' (R U2 R') D (R U2 R)","R2 D (R' U2 R) D' (R' U2 R')","F' (r U R' U') (r' F R)","x (R2 F R F') (R U2 r') (U r U2) x'",
  "(R U) (R2 F R F')","(R U2) (R2 F R F')","(R U') (R2 F R F')","(F' U2) (F2 R' F' R)","(F2 U2) (R' F R) (U2 F2)","(F2 U2) (R' F' R) (U2 F2)","(R2 U) (R2 U) (R2 U2 R2)","(R2 U2) (F R2 F') (U2 R2)","(R' U2) (R2 U) (R2 U R)","(F2 U2) (F U F') (U F2)","(R2 U2) (R' U' R) (U' R2)","(R2 U) (R' U R) (U2 R2)","(R F) (U R U' R') (F' U' R')","(R U) F (R U R' U') (F' R')","(R U R' U') (F' U' F)","(R U2) (R U2) (F R F') (U2 R2)","(R U') (R U2) (F R2 F') (U2 R2)","(R U2) (R U) (R' U R) (U2 R2)"])BRK[tokens(a).join(' ')]=a;
const tokGroups=(a,trig=TRIGGERS)=>{ // [[tokens], isGroup] in order; brackets typed by the user win over the automatic ones
  if(!/[()]/.test(a))a=BRK[tokens(a).join(' ')]||a;
  if(/[()]/.test(a))return a.replace(/[\[\]]/g,' ').split(/(\([^()]*\))/).map(x=>[tokens(x),x[0]==='(']).filter(x=>x[0].length);
  const t=tokens(a),n=t.length;
  // best split: cover as many moves as possible with as few pieces as possible
  const best=Array(n+1);best[n]=[0,null];
  for(let i=n-1;i>=0;i--){best[i]=[best[i+1][0]+2.1,1,false];
    for(const g of trig)if(i+g.length<=n&&g.every((m,k)=>t[i+k]===m)){const c=best[i+g.length][0]+1+(g.length===3?.25:0);if(c<best[i][0])best[i]=[c,g.length,true]}}
  const out=[];for(let i=0;i<n;){const [,l,g]=best[i];if(!g&&out.length&&!out[out.length-1][1])out[out.length-1][0].push(t[i]);else out.push([t.slice(i,i+l),g]);i+=l}
  return out};
const fmtGroups=(a,trig)=>tokGroups(a,trig).map(([t,g])=>g?`<span class="ag"><span class="par">(</span>${t.map(mv).join(' ')}<span class="par">)</span></span>`:t.map(mv).join(' ')).join(' ');
// chips with the bracketed moves boxed together; chip(move,index) draws one, pre/post = U turns around the algorithm
// F2L: what each bracket does, from where the corner and edge of the pair start (a piece stuck in a slot has to come out first)
function f2lLabels(a){const f=FX.info(applyAlg(SOLVED,invertAlg(a)),'F','R'),G=tokGroups(a,TRIG_F2L),first=G.findIndex(x=>x[1]);
  return G.map(([,g],k)=>!g?'':k===G.length-1?'ใส่ช่อง':k===first&&!(f.cUp&&f.eUp)?'ดึงออก':'จัดคู่')}
// names of the well-known sets inside an algorithm, for the glossary under it
const SETINFO={"L' U' L U":'เซ็กซี่มูฟแบบส่องกระจก',"R U R' U'":'ชุดที่เจอบ่อยที่สุด ใช้มือขวากับนิ้วชี้',"U R U' R'":'เซ็กซี่มูฟแบบย้อนกลับ',"R' F R F'":'R ลง, F ตาม, R ขึ้น, F กลับ',"F R' F' R":'สเลดจ์แฮมเมอร์แบบย้อนกลับ',"F R U R' U' F'":'เปิดด้วย F ทำเซ็กซี่มูฟ แล้วปิดด้วย F\'',"f R U R' U' f'":'เปิดด้วย f (2 ชั้น) ทำเซ็กซี่มูฟ แล้วปิดด้วย f\'',"R2 F R F'":'สเลดจ์แฮมเมอร์ที่ R\' ท่าแรกรวมกับ R ก่อนหน้าเป็น R2'};
const SETNAME=s=>KNOWN[s]||{"R2 F R F'":'สเลดจ์แฮมเมอร์',"L' U' L U":'เซ็กซี่มูฟมือซ้าย'}[s];
const setGloss=(a,trig)=>[...new Set(tokGroups(a,trig).filter(x=>x[1]).map(x=>x[0].join(' ')))].filter(s=>SETINFO[s]).map(s=>`<li>${fmtAlg('('+s+')')} <b>${SETNAME(s)}</b> <span class="mute">${SETINFO[s]}</span></li>`).join('');
const groupChips=(a,chip,pre='',post='',trig,pull='',kh)=>{let k=0;const run=t=>t.map(m=>chip(m,k++)).join('');
  if(kh)return kh.map(([x,l])=>`<i class="cg lab" data-l="${l}">${run(tokens(x))}</i>`).join('');
  // small text under a box: what it does (F2L) and its name when it is a well-known set
  const step=trig===TRIG_F2L?f2lLabels(a):[],lab=tokGroups(a,trig).map(([t,g],j)=>{const n=g&&SETNAME(t.join(' '));return step[j]?step[j]+(n?` (${n})`:''):n||''});
  return (pull?`<i class="cg lab" data-l="ดึงออกจากช่องอื่น">${run(tokens(pull))}</i>`:'')+run(tokens(pre))+tokGroups(a,trig).map(([t,g],j)=>g?`<i class="cg${lab[j]?' lab':''}"${lab[j]?` data-l="${lab[j]}"`:''}>${run(t)}</i>`:run(t)).join('')+run(tokens(post))};

// --- check an algorithm: which case does it solve?
const LLKEY=(()=>{const A=['','U','U2',"U'"],TOP=[0,1,2,3,4,5,6,7,8,9,10,11,18,19,20,36,37,38,45,46,47];
  const REST=[...Array(54).keys()].filter(i=>!TOP.includes(i));let T=null;
  const yel=st=>TOP.map(i=>st[i]==='U'?1:0).join('');
  const build=()=>{T={};for(const [id,a] of Object.entries(ALG_DEF)){const s=applyAlg(SOLVED,invertAlg(a));
    for(const y of A){if(id[0]==='o')T[yel(applyAlg(s,y))]=id;else for(const x of A)T[applyAlg(applyAlg(applyAlg(SOLVED,x),invertAlg(a)),y).join('')]=id}}};
  return a=>{if(!T)build();const s=applyAlg(SOLVED,invertAlg(a));if(REST.some(i=>s[i]!==SOLVED[i]))return null;const f=s.join('');
    return f in T?T[f]:T[yel(s)]||(yel(s)===yel(SOLVED)?'done':null)}})();
const ROT24=(()=>{const seen={},out=[];for(const a of ['','x','x2',"x'",'z',"z'"])for(const b of ['','y','y2',"y'"]){const r=(a+' '+b).trim(),k=[4,13,22].map(i=>applyAlg(SOLVED,r)[i]).join('');if(!seen[k]){seen[k]=1;out.push(r)}}return out})();
// text the user typed -> {alg,id} or {err}
function readAlg(text){
  let s=String(text||'').replace(/[’‘′´`]/g,"'").replace(/\[/g,'(').replace(/\]/g,')').replace(/,/g,' ');
  const RE=/[URFDLBMESxyz]w?(?:2'|'2|[23']|)|[urfdlb](?:2'|'2|[23']|)|[()]/g;
  const bad=s.replace(RE,'').replace(/\s+/g,'');if(bad)return {err:`อ่าน "${bad.slice(0,8)}" ไม่ออก ใช้ได้เฉพาะตัวอักษรท่าหมุน เช่น R U' F2`};
  let t=s.match(RE)||[],d=0;for(const x of t){if(x==='('&&d++)return {err:'วงเล็บซ้อนกันอยู่ ใช้ได้ชั้นเดียว'};if(x===')'&&--d<0)return {err:'วงเล็บเปิดปิดไม่ครบคู่'}}if(d)return {err:'วงเล็บเปิดปิดไม่ครบคู่'};
  t=t.map(x=>/[()]/.test(x)?x:parseMove(x.replace("'2",'2')).name);
  if(t.filter(x=>!/[()]/.test(x)).length>40)return {err:'ยาวเกิน 40 ท่า'};
  // turns of the whole cube / top layer before the first real move only change how you hold the case: the picture is drawn to match
  const edge=(from)=>{for(;;){const k=from?t.findIndex(x=>!/[()]/.test(x)):t.findLastIndex(x=>!/[()]/.test(x));if(k<0||!(from?/^[yU]/:/^[yU]/).test(t[k]))return;t.splice(k,1)}};
  edge(true);edge(false);
  let a=t.join(' ').replace(/\( +/g,'(').replace(/ +\)/g,')').replace(/\(\)/g,'').replace(/\s+/g,' ').trim();if(!a)return {err:'ยังไม่มีท่าหมุน'};
  const c=applyAlg(SOLVED,a),fix=ROT24.find(r=>{const e=applyAlg(c,r);return [4,13,22].every(i=>e[i]===SOLVED[i])});if(fix)a+=' '+fix; // finish with the cube held as it started
  return {alg:a,id:LLKEY(a)}}

// --- which algorithm each case uses
const sameAlg=(a,b)=>tokens(a).join(' ')===tokens(b).join(' ');
const algRow=id=>id[0]==='o'?OLL.find(c=>'o'+c[0]===id):id[0]==='p'?PLL.find(c=>'p'+c[0]===id):null;
const algBook=()=>{const b=safeLoad('rk_algs');return b&&typeof b==='object'?b:{}}; // id -> {use, own}
const algOf=id=>{const r=algRow(id);return r&&r[r.length-1]};
function algOptions(id){const own=algBook()[id]?.own;return [[ALG_DEF[id],'def'],...(ALTS[id]||[]).map(a=>[a,'alt']),...(own?[[own,'own']]:[])]}
function useAlg(id,a,own){const b=algBook(),e=b[id]||{};if(own!==undefined)e.own=own;e.use=a;if(sameAlg(a,ALG_DEF[id]))delete e.use;if(!e.own)delete e.own;
  if(Object.keys(e).length)b[id]=e;else delete b[id];safeStore('rk_algs',b);const r=algRow(id);r[r.length-1]=a;window.dispatchEvent(new Event('rk-algs'))}
// saved choices are checked again on load, so a damaged backup file can never give a wrong algorithm
for(const [id,e] of Object.entries(algBook())){const r=algRow(id);if(r&&e&&typeof e.use==='string'){try{if(LLKEY(e.use)===id)r[r.length-1]=e.use}catch(_){}}}

// --- easy or hard? A rule of thumb worked out from the moves, not a measurement of anyone's hands
const TCOST={U:1,R:1,r:1.15,F:1.35,D:1.35,L:1.5,l:1.6,M:1.5,f:1.6,u:1.5,d:1.6,S:2.2,E:2.2,B:2.4,b:2.4,x:1.4,y:2,z:2};
const KNOWN={"R U R' U'":'เซ็กซี่มูฟ',"U R U' R'":'เซ็กซี่มูฟกลับด้าน',"R' F R F'":'สเลดจ์แฮมเมอร์',"F R' F' R":'สเลดจ์กลับด้าน',"F R U R' U' F'":'เซ็กซี่มูฟครอบด้วย F',"f R U R' U' f'":'เซ็กซี่มูฟครอบด้วย f'};
function rateAlg(a){const t=tokens(a),g=tokGroups(tokens(a).join(' ')),b=t.map(m=>parseMove(m).base),n=c=>b.filter(x=>c.includes(x)).length;
  let turn=0;t.forEach((m,i)=>{turn+=TCOST[b[i]]*(('xyz'.includes(b[i])&&(i===0||i===t.length-1))?.5:1)+(/2/.test(m)&&!/[UMxyz]/.test(b[i])?.25:0)});
  const seen={};let mem=0;const names=[];let rep=0,loose=0;
  for(const [x,k] of g){if(!k){mem+=x.length;loose+=x.length;continue}const s=x.join(' ');if(seen[s]){mem+=.7;rep++}else{mem+=KNOWN[s]?1.2:1.7;if(KNOWN[s])names.push(KNOWN[s])}seen[s]=1}
  mem+=t.length*.12;
  const good=[],hard=[];
  if(!b.some(x=>!'RUr'.includes(x)))good.push(`ใช้แค่หน้า${colName('R')}กับ${colName('U')} มือขวาทำได้ยาว`);
  if(n('Bb'))hard.push(`หมุนหน้าหลัง (${colName('B')}) ${n('Bb')} ท่า เอื้อมนิ้วยาก`);
  if(n('SE'))hard.push(`มีชั้นกลาง ${[...new Set(b.filter(x=>'SE'.includes(x)))].join(' ')} ที่ไม่ค่อยคุ้นมือ`);
  if(n('M'))hard.push(`มีชั้นกลาง M ${n('M')} ท่า ต้องฝึกใช้นิ้วนางดัน`);
  if(n('Ll'))hard.push(`ใช้มือซ้ายหมุนหน้า${colName('L')} ${n('Ll')} ท่า`);
  if(n('Dd'))hard.push(`หมุนหน้าล่าง ${n('Dd')} ท่า`);
  if(b.slice(1,-1).some(x=>'xyz'.includes(x)))hard.push('ต้องพลิกลูกกลางสูตร');
  const mg=[],mh=[];if(names.length)mg.push('มี'+[...new Set(names)].join(' กับ '));if(rep)mg.push('มีชุดที่ซ้ำกัน');
  if(loose>=6)mh.push(`มี ${loose} ท่าที่ไม่เข้าชุด ต้องจำทีละท่า`);
  return {n:t.length,turn,mem,good,hard,mg,mh}}
// compare the options of one case: who is clearly easiest to turn / to remember
function rateOptions(list){const r=list.map(rateAlg);for(const k of ['turn','mem']){const v=r.map(x=>x[k]),lo=Math.min(...v),rest=v.filter(x=>x>lo*1.08).length;
  r.forEach(x=>{x[k+'Tag']=list.length<2?'':x[k]<=lo*1.08?(rest?'easy':''):x[k]>=lo*1.35?'hard':''})}return r}
