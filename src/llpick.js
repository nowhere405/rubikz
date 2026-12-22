{
// ===== OLL / PLL tap-to-find =====
// OLL: tap every sticker that shows YELLOW (top + the top row of the 4 sides). Matched exactly, any top turn.
// PLL: pick the colour of the front face, then tap the 3 front + 3 right top-row stickers to cycle their colour.
//      Two sides are enough to tell all 21 PLLs apart (checked over every top turn before and after).
const A=['','U','U2',"U'"];
const TOP=[0,1,2,3,5,6,7,8],SIDE=[18,19,20,9,10,11,45,46,47,36,37,38],OLLI=[...TOP,...SIDE],PLLI=[18,19,20,9,10,11];
const OK={},PL=[];
function build(){for(const k in OK)delete OK[k];PL.length=0;OLL.forEach(([n,nm,a])=>A.forEach(y=>{const st=applyAlg(SOLVED,(invertAlg(a)+' '+y).trim());const k=OLLI.map(i=>st[i]==='U'?1:0).join('');
  if(!OK[k]||(OK[k].pre&&!y))OK[k]={id:'o'+n,name:'OLL #'+n,pre:y?invertAlg(y):''}}));
PLL.forEach(([n,a])=>A.forEach(x=>A.forEach(y=>{const st=applyAlg(SOLVED,(x+' '+invertAlg(a)+' '+y).trim());
  PL.push({k:PLLI.map(i=>st[i]),id:'p'+n,name:n+'-perm',pre:y?invertAlg(y):'',post:x?invertAlg(x):''})})));
A.forEach(x=>{const st=applyAlg(SOLVED,x);PL.push({k:PLLI.map(i=>st[i]),solved:true,post:x?invertAlg(x):''})})}
build();window.addEventListener('rk-algs',()=>{build();draw();find()}); // another algorithm can start from another angle
const RING=['green','orange','blue','red'];
let mode='oll',yel=new Set(),front=0,pc={},found=null;
const nm=c=>STDNAME[c],col=c=>hex(dispRGB(c));
// face letter -> colour with RING[front] at the front
const sideCol=f=>RING[(front+{F:0,R:1,B:2,L:3}[f])%4];
// sticker rectangles (top view, back at the top)
const S=40,G=4,O=26,T=20;
function cell(i){const f=Math.floor(i/9),c=i%9;
  if(f===0)return [O+(c%3)*S,O+Math.floor(c/3)*S,S,S];
  if(f===2)return [O+c*S,O+3*S+G,S,T];
  if(f===5)return [O+(2-c)*S,O-G-T,S,T];
  if(f===1)return [O+3*S+G,O+(2-c)*S,T,S];
  return [O-G-T,O+c*S,T,S]}
const rect=(i,fill,tap)=>{const [x,y,w,h]=cell(i);return `<rect ${tap?`data-i="${i}"`:''} x="${x+2}" y="${y+2}" width="${w-4}" height="${h-4}" rx="4" fill="${fill}" stroke="#111" stroke-width="2"/>`};
const GRAY='#3a4150';
function draw(){let r='';const Y=col('yellow');
  if(mode==='oll'){r+=rect(4,Y);for(const i of OLLI)r+=rect(i,yel.has(i)?Y:GRAY,true)}
  else{for(let i=0;i<9;i++)r+=rect(i,Y);for(const i of [45,46,47,36,37,38])r+=rect(i,'#262c38');
    for(const i of PLLI)r+=rect(i,pc[i]?col(pc[i]):GRAY,true);
    // centre colour tabs outside the two sides you look at
    r+=`<rect x="${O+S+8}" y="${O+3*S+G+T+6}" width="${S-16}" height="8" rx="3" fill="${col(sideCol('F'))}"/><rect x="${O+3*S+G+T+6}" y="${O+S+8}" width="8" height="${S-16}" rx="3" fill="${col(sideCol('R'))}"/>`}
  $('pkSvg').innerHTML=r;
  $('pkFront').hidden=mode!=='pll';
  if(mode==='pll')$('pkFront').innerHTML='<span class="mute">หน้าที่หันเข้าหาตัว:</span>'+RING.map((c,k)=>`<button data-k="${k}" aria-pressed="${k===front}"><i class="fdot" style="background:${col(c)}"></i> ${nm(c)}</button>`).join('')}
const msg=(h,cls='')=>{$('pkMsgL').className=cls;$('pkMsgL').innerHTML=h};
const chip=m=>`<span style="${chipStyle(m)}" class="pkchip">${mv(m)}</span>`;
function find(){found=null;$('pkGoL').hidden=true;
  if(mode==='oll'){if(!yel.size)return msg('ถือ<b>เหลืองบน</b> แล้วแตะทุกช่องที่เห็น<b>สีเหลือง</b> ทั้งบนหน้าบนและแถวบนของด้านข้าง');
    const r=OK[OLLI.map(i=>yel.has(i)?1:0).join('')];
    if(yel.size===20)return msg('หน้าบนเหลืองครบแล้ว ข้าม OLL ไปทำ PLL ได้เลย','ok');
    if(!r)return msg(`แตะไป ${yel.size} ช่อง ยังไม่ตรงเคสไหน (ทุกเคสมีสีเหลืองรวม 8 ช่อง นับไม่รวมตรงกลาง)`);
    found=r;$('pkGoL').hidden=false;return msg(`ตรงกับ <b>${r.name}</b> เช็คภาพให้ตรงกับลูกจริง แล้วกด <b>ตกลง</b>`)}
  const fill=PLLI.filter(i=>pc[i]);
  if(!fill.length)return msg(`ถือเหลืองบน ให้<b>${nm(sideCol('F'))}</b>หันเข้าหาตัว ดูแถวบนของ<b>ด้านหน้า</b>กับ<b>ด้านขวา</b> แล้วแตะแต่ละช่องจนสีตรงกับลูกจริง`);
  const toL={};for(const f of 'FRBL')toL[sideCol(f)]=f;
  const c=PL.filter(e=>fill.every(i=>e.k[PLLI.indexOf(i)]===toL[pc[i]]));
  const names=[...new Set(c.map(e=>e.solved?'เสร็จแล้ว':e.name))];
  if(!c.length)return msg('ไม่มีเคสที่สีแบบนี้ ลองเช็คสีอีกที (หรือเช็คว่าเลือกหน้าที่หันเข้าหาตัวถูกไหม)','bad');
  if(names.length>1)return msg(`เป็นได้ ${names.length} เคส: ${names.slice(0,6).join(', ')}${names.length>6?' ...':''} แตะต่ออีกหน่อย`);
  if(c[0].solved&&fill.length===6)return msg(c[0].post?`PLL เสร็จแล้ว หมุนหน้าบน ${chip(c[0].post)} ก็จบ`:'เสร็จทั้งลูกแล้ว!','ok');
  if(c[0].solved)return msg('ดูเหมือนเสร็จแล้ว แตะให้ครบ 6 ช่องเพื่อเช็ค');
  // same case; the U turn before/after can still differ until all 6 are in
  const pres=new Set(c.map(e=>e.pre)),posts=new Set(c.map(e=>e.post));
  found={...c[0],post:posts.size===1?c[0].post:''};if(pres.size>1)found.pre=null;
  $('pkGoL').hidden=found.pre===null;
  msg(`ตรงกับ <b>${c[0].name}</b>${found.pre===null?' แตะให้ครบอีกนิดเพื่อรู้ว่าต้องหมุนหน้าบนก่อนไหม':' เช็คให้ตรงกับลูกจริง แล้วกด <b>ตกลง</b>'}`)}
function go(){const r=found;if(!r||r.pre===null)return;$('pkGoL').hidden=true;
  msg(`เปิด <b>${r.name}</b> แล้ว${r.pre?` หมุนหน้าบน ${chip(r.pre)} ก่อน แล้วเล่นสูตร`:''}${r.post?` จบแล้วหมุน ${chip(r.post)} อีกที`:''}`,'ok');
  window.refOpen?.(r.id,{pre:r.pre,post:r.post,sch:mode==='pll'?{...DEFAULT_SCHEME,F:sideCol('F'),R:sideCol('R'),B:sideCol('B'),L:sideCol('L')}:undefined});
  if(innerWidth<820)setTimeout(()=>$('r_playCard').scrollIntoView({behavior:'smooth',block:'start'}),120)}
$('pkSvg').addEventListener('click',e=>{const t=e.target.closest('[data-i]');if(!t)return;const i=+t.dataset.i;
  if(mode==='oll'){yel.has(i)?yel.delete(i):yel.add(i)}
  else{const order=[undefined,...[0,1,2,3].map(k=>RING[(front+k)%4])];pc[i]=order[(order.indexOf(pc[i])+1)%order.length]}
  draw();find()});
$('pkFront').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;front=+b.dataset.k;pc={};draw();find()});
$('pkGoL').addEventListener('click',go);
$('pkResetL').addEventListener('click',()=>{yel=new Set();pc={};draw();find()});
window.addEventListener('rk-colours',()=>draw());
window.llPickSet=s=>{if(s==='f2l'||s===mode)return;mode=s;draw();find()};
window.rkLLTap=i=>$('pkSvg').querySelector(`[data-i="${i}"]`)?.dispatchEvent(new MouseEvent('click',{bubbles:true})); // used by tests
draw();find();
}
