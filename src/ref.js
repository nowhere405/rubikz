{
// ===== Algorithm reference page: list on the left, 3D player on the right =====
const OLL_TH={'Dot':'จุด','Square':'สี่เหลี่ยม','Small lightning':'สายฟ้าเล็ก','Fish':'ปลา','Knight move':'ม้าหมากรุก','Cross':'กากบาท','Corners oriented':'มุมเสร็จแล้ว','Awkward':'รูปแปลก','P shape':'ตัว P','T shape':'ตัว T','C shape':'ตัว C','W shape':'ตัว W','Big lightning':'สายฟ้าใหญ่','Small L':'ตัว L เล็ก','Line':'เส้น'};
const caseState=a=>applyAlg(SOLVED,invertAlg(a));
// OLL: what the top edges look like (first thing you see on the yellow face)
function edgeShape(st){const e=[1,3,5,7].map(i=>st[i]==='U');const n=e.filter(Boolean).length;
  if(n===0)return 'dot';if(n===4)return 'cross';return (e[0]&&e[3])||(e[1]&&e[2])?'line':'L'}
// PLL: how many sides show "headlights" (two matching corner stickers)
function headlights(st){return [[18,20],[9,11],[45,47],[36,38]].filter(([a,b])=>st[a]===st[b]).length}
const FILTERS={
  f2l:{help:'ภาพถือเหลืองบน เขียวหน้า ช่องเป้าหมายคือหน้าขวา (ระหว่างเขียวกับส้ม) ชิ้นสีเทาไม่ต้องสนใจ',opts:[['all','ทั้งหมด'],['0',F2LG[0]],['1',F2LG[1]],['2',F2LG[2]],['3',F2LG[3]]]},
  oll:{help:'ดูขอบสีเหลืองบนหน้าบนก่อน (ไม่นับมุม) แล้วเลือกรูปที่ตรงกัน',opts:[['all','ทั้งหมด'],['dot','จุด (ไม่มีขอบเหลือง)'],['L','ตัว L (ขอบ 2 ชิ้นติดกัน)'],['line','เส้น (ขอบ 2 ชิ้นตรงข้าม)'],['cross','กากบาท (ขอบครบ)']]},
  pll:{help:'ดูมุมด้านข้าง: "หัวไฟ" คือมุมสองชิ้นบนด้านเดียวกันที่สีเหมือนกัน',opts:[['all','ทั้งหมด'],['4','หัวไฟทุกด้าน'],['1','หัวไฟด้านเดียว'],['0','ไม่มีหัวไฟเลย']]},
};
let set='f2l',filt='all',learned=safeLoad('rk_learned')||{};
function items(){
  if(set==='f2l')return F2L.map(([g,a],i)=>({id:'f'+i,t:'#'+(i+1),sub:F2LG[g],a,k:String(g)}));
  if(set==='oll')return OLL.map(([n,name,a])=>({id:'o'+n,t:'#'+n,sub:OLL_TH[name]||name,a,k:edgeShape(caseState(a))}));
  return PLL.map(([n,a])=>({id:'p'+n,t:n+'-perm',sub:'',a,k:String(headlights(caseState(a)))}));
}
let list=[],cur=null;
function render(){
  scheme={...DEFAULT_SCHEME};
  document.querySelectorAll('nav .tab').forEach(b=>b.setAttribute('aria-selected',b.dataset.s===set));
  const F=FILTERS[set];$('filterHelp').textContent=F.help;
  $('filters').innerHTML=F.opts.map(([k,l])=>`<button data-k="${k}" aria-pressed="${k===filt}">${l}</button>`).join('');
  list=items().filter(c=>filt==='all'||c.k===filt);
  $('algList').innerHTML=list.map(c=>{
    const pic=set==='f2l'?`<canvas width="200" height="200" data-a="${c.a}" style="width:100%;aspect-ratio:1"></canvas>`:svgLL(caseState(c.a),set);
    return `<div class="alg ${learned[c.id]?'learned':''} ${cur&&cur.id===c.id?'sel':''}" data-id="${c.id}" tabindex="0">${pic}<div class="n">${c.t} <span class="mute">${c.sub}</span>${learned[c.id]?' <span class="ok">✓</span>':''}</div><code>${c.a}</code></div>`}).join('');
  document.querySelectorAll('#algList canvas').forEach(cv=>{const pl=new Player(cv,true);pl.yaw=-0.62;pl.pitch=0.55;const st=caseState(cv.dataset.a);pl.st=st;pl.mask=pairMask(st);pl.draw()});
  const all=items();$('learnCount').textContent=`จำได้แล้ว ${all.filter(c=>learned[c.id]).length}/${all.length}`;
}
document.querySelectorAll('nav .tab').forEach(b=>b.addEventListener('click',()=>{set=b.dataset.s;filt='all';render()}));
$('filters').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;filt=b.dataset.k;render()});

// ---------- player ----------
const P=new Player($('cv'));
let moves=[],i=0,start=SOLVED,busy=false;
const dur=()=>2100-+$('speed').value;
const stateAt=k=>{let s=start;for(let j=0;j<k;j++)s=applyMove(s,moves[j]);return s};
function open(id){
  queued=0;
  const c=items().find(x=>x.id===id);if(!c)return;cur=c;
  start=caseState(c.a);moves=tokens(c.a);i=0;P.maskFn=set==='f2l'?pairMask:null;P.set(start);
  document.querySelectorAll('#algList .alg').forEach(d=>d.classList.toggle('sel',d.dataset.id===id));
  $('caseName').textContent=`${set.toUpperCase()} ${c.t}${c.sub?' · '+c.sub:''}`;
  $('gloss').innerHTML=glossary(moves);
  update();
}
function update(){
  const n=moves.length;
  $('chips').innerHTML=moves.map((m,j)=>`<span data-j="${j}" class="${j<i-1?'done':j===i-1?'cur':''}" style="${chipStyle(m)}">${m}</span>`).join('');
  $('pBack').disabled=i===0;$('pAgain').disabled=i===0;$('pNext').disabled=!cur;
  if(!cur)return;
  if(i===0){$('stepInfo').textContent=`สูตรนี้มี ${n} ท่า`;$('curMove').textContent='พร้อม';$('curMove').style.cssText='font-size:28px';
    $('curTitle').textContent=set==='f2l'?'ถือเหลืองบน เขียวหันเข้าหาตัว':'หมุนหน้าเหลือง (U) ให้ลูกจริงตรงกับภาพก่อน';$('curDesc').textContent='แล้วกด Space หรือ "เริ่ม"';$('pNext').textContent='เริ่ม ▶';}
  else{const m=moves[i-1],e=explain(m);$('stepInfo').textContent=`ท่าที่ ${i} จาก ${n}`;
    $('curMove').textContent=m;$('curMove').style.cssText=e.col?`color:${faceHex(e.col)};-webkit-text-stroke:1.5px #0008`:'';
    $('curTitle').textContent=e.t;$('curDesc').textContent=e.d;$('pNext').textContent=i>=n?'จบสูตร':'ท่าถัดไป ▶';}
  if(i>=n&&n)$('pNext').disabled=true;
  // what to do after this case
  const idx=list.findIndex(x=>x.id===cur.id);
  const nextSet={f2l:['oll','ไปหา OLL ต่อ ▶'],oll:['pll','ไปหา PLL ต่อ ▶'],pll:null}[set];
  $('caseNav').innerHTML=`<button id="cPrev" ${idx<=0?'disabled':''}>‹ เคสก่อน</button><button id="cNext" ${idx<0||idx>=list.length-1?'disabled':''}>เคสถัดไป ›</button>`+
    `<button id="cLearn">${learned[cur.id]?'✓ จำได้แล้ว':'ติ๊กว่าจำได้'}</button>`+
    (i>=n&&nextSet?`<button class="pri" id="cStage">${nextSet[1]}</button>`:'')+(i>=n&&set==='pll'?'<span class="ok">เสร็จทั้งลูกแล้ว!</span>':'');
}
let queued=0;
async function next(){if(!cur||i>=moves.length)return;if(busy){queued=Math.min(queued+1,20);return}busy=true;i++;update();await P.play(moves[i-1],queued?dur()*.5:dur());busy=false;if(queued){queued--;next()}}
async function back(){if(busy||i<=0)return;busy=true;const m=moves[i-1];i--;update();await P.play(invertAlg(m),dur()*.7);busy=false}
async function again(){if(busy||i<=0)return;busy=true;P.set(stateAt(i-1));await new Promise(r=>setTimeout(r,300));await P.play(moves[i-1],dur());busy=false}
$('pNext').addEventListener('click',next);$('pBack').addEventListener('click',back);$('pAgain').addEventListener('click',again);
$('chips').addEventListener('click',async e=>{const s=e.target.closest('span[data-j]');if(!s||busy)return;i=+s.dataset.j+1;P.set(stateAt(i));update()});
$('caseNav').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  const idx=list.findIndex(x=>x.id===cur.id);
  if(b.id==='cPrev'&&idx>0)open(list[idx-1].id);
  if(b.id==='cNext'&&idx<list.length-1)open(list[idx+1].id);
  if(b.id==='cLearn'){learned[cur.id]=!learned[cur.id];safeStore('rk_learned',learned);render();update()}
  if(b.id==='cStage'){set={f2l:'oll',oll:'pll'}[set];filt='all';render();scrollTo({top:0});$('stepInfo').textContent='เลือกเคสที่ตรงกับลูกจริงของคุณ';}
});
$('algList').addEventListener('click',e=>{const d=e.target.closest('.alg');if(d){open(d.dataset.id);if(innerWidth<820)scrollTo({top:0,behavior:'smooth'})}});
$('algList').addEventListener('keydown',e=>{const d=e.target.closest('.alg');if(d&&e.key==='Enter')open(d.dataset.id)});
addEventListener('keydown',e=>{if(e.repeat||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))return;
  if(e.code==='Space'){e.preventDefault();document.activeElement?.blur?.();next()}
  else if(e.key==='Control'){e.preventDefault();back()}
  else if(e.key==='ArrowRight'&&cur){const k=list.findIndex(x=>x.id===cur.id);if(k<list.length-1)open(list[k+1].id)}
  else if(e.key==='ArrowLeft'&&cur){const k=list.findIndex(x=>x.id===cur.id);if(k>0)open(list[k-1].id)}});
render();update();P.draw();
}
