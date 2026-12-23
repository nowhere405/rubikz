{
// ===== Algorithm reference page: list on the left, 3D player on the right =====
const OLL_TH={'Dot':'จุด','Square':'สี่เหลี่ยม','Small lightning':'สายฟ้าเล็ก','Fish':'ปลา','Knight move':'ม้าหมากรุก','Cross':'กากบาท','Corners oriented':'มุมเสร็จแล้ว','Awkward':'รูปแปลก','P shape':'ตัว P','T shape':'ตัว T','C shape':'ตัว C','W shape':'ตัว W','Big lightning':'สายฟ้าใหญ่','Small L':'ตัว L เล็ก','Line':'เส้น'};
const caseState=a=>applyAlg(SOLVED,invertAlg(a));
// OLL: what the top edges look like (first thing you see on the yellow face)
function edgeShape(st){const e=[1,3,5,7].map(i=>st[i]==='U');const n=e.filter(Boolean).length;
  if(n===0)return 'dot';if(n===4)return 'cross';return (e[0]&&e[3])||(e[1]&&e[2])?'line':'L'}
// PLL: how many sides show "headlights" (two matching corner stickers)
function headlights(st){return [[18,20],[9,11],[45,47],[36,38]].filter(([a,b])=>st[a]===st[b]).length}
// 4LLL = 2-look OLL (edges: #44/#45 algs, corners: #21-27) + 2-look PLL (T, Y for corners; Ua, Ub, H, Z for edges)
const FOURLLL={oll:[21,22,23,24,25,26,27,44,45],pll:['T','Y','Ua','Ub','H','Z']};
const FILTERS={
  f2l:{help:'ภาพถือเหลืองบน เขียวหน้า ช่องเป้าหมายคือหน้าขวา (ระหว่างเขียวกับส้ม) ชิ้นสีเทาไม่ต้องสนใจ',opts:[['all','ทั้งหมด'],['0',F2LG[0]],['1',F2LG[1]],['2',F2LG[2]],['3',F2LG[3]]]},
  oll:{help:'ดูขอบสีเหลืองบนหน้าบนก่อน (ไม่นับมุม) แล้วเลือกรูปที่ตรงกัน',opts:[['all','ทั้งหมด'],['dot','จุด (ไม่มีขอบเหลือง)'],['L','ตัว L (ขอบ 2 ชิ้นติดกัน)'],['line','เส้น (ขอบ 2 ชิ้นตรงข้าม)'],['cross','กากบาท (ขอบครบ)']]},
  pll:{help:'ดูมุมด้านข้าง: "หัวไฟ" คือมุมสองชิ้นบนด้านเดียวกันที่สีเหมือนกัน',opts:[['all','ทั้งหมด'],['4','หัวไฟทุกด้าน'],['1','หัวไฟด้านเดียว'],['0','ไม่มีหัวไฟเลย']]},
};
let set='f2l',filt='all',f2={c:'all',g:'all',l4:false},learned=safeLoad('rk_learned')||{};
function items(){
  if(set==='f2l')return F2L.map(([g,a],i)=>({id:'f'+i,t:'#'+(i+1),sub:F2LG[g],a,k:String(g)}));
  if(set==='oll')return OLL.map(([n,name,a])=>{const st=caseState(a);return {id:'o'+n,t:'#'+n,sub:OLL_TH[name]||name,a,k:edgeShape(st),c:String([0,2,6,8].filter(i=>st[i]==='U').length),g:OLL_TH[name]||name,l4:FOURLLL.oll.includes(n)}});
  return PLL.map(([n,a])=>({id:'p'+n,t:n+'-perm',sub:FOURLLL.pll.includes(n)?'4LLL':'',a,k:String(headlights(caseState(a))),l4:FOURLLL.pll.includes(n)}));
}
let list=[],cur=null,showArrows=safeLoad('rk_arrows')??true;
// vs = colours the player/chips use: normally standard, but the tap-to-find picker can turn another slot to the front
let vs=DEFAULT_SCHEME;
const withDefault=(fn,fixed)=>function(...a){const keep=scheme;scheme=fixed?DEFAULT_SCHEME:vs;try{return fn.apply(this,a)}finally{scheme=keep}};
window.addEventListener('rk-colours',()=>render());
const render=withDefault(function(){
  if($('r_pick')){$('pkF2L').hidden=set!=='f2l';$('pkLL').hidden=set==='f2l';window.llPickSet?.(set)}
document.querySelectorAll('#r_sets .tab').forEach(b=>b.setAttribute('aria-selected',b.dataset.s===set));
  const F=FILTERS[set];$('r_filterHelp').textContent=F.help;
  $('r_filters').innerHTML=F.opts.map(([k,l])=>`<button data-k="${k}" aria-pressed="${k===filt}">${l}</button>`).join('');
  const all0=items();
  let extra='';
  if(set==='oll'){
    const groups=[...new Set(all0.map(c=>c.g))];
    extra+=`<div class="frow"><span class="mute">มุมเหลืองบนหน้าบน:</span>${[['all','ไม่สน'],['0','0 มุม'],['1','1 มุม'],['2','2 มุม'],['4','4 มุม']].map(([k,l])=>`<button data-c="${k}" aria-pressed="${f2.c===k}">${l}</button>`).join('')}</div>`;
    extra+=`<div class="frow"><span class="mute">ชื่อกลุ่ม:</span><select id="r_group"><option value="all">ทุกกลุ่ม</option>${groups.map(g=>`<option ${f2.g===g?'selected':''}>${g}</option>`).join('')}</select></div>`;
  }
  if(set==='pll')extra+=`<div class="frow"><button data-arw="1" aria-pressed="${showArrows}">ลูกศรบอกชิ้นที่สลับ: ${showArrows?'เปิด':'ปิด'}</button></div>`;
  if(set!=='f2l')extra+=`<div class="frow"><button data-l4="1" aria-pressed="${f2.l4}">เฉพาะ 4LLL (${set==='oll'?9:6} เคส สำหรับมือใหม่)</button></div>`;
  $('r_filters').innerHTML+=extra;
  list=all0.filter(c=>(filt==='all'||c.k===filt)&&(set!=='oll'||((f2.c==='all'||c.c===f2.c)&&(f2.g==='all'||c.g===f2.g)))&&(set==='f2l'||!f2.l4||c.l4));
  if(!list.length)$('r_algList').innerHTML='<p class="mute">ไม่มีเคสที่ตรงกับตัวกรองนี้ ลองเอาตัวกรองบางอันออก</p>';
  if(list.length)$('r_algList').innerHTML=list.map(c=>{
    const pic=set==='f2l'?`<canvas width="200" height="200" data-a="${c.a}" style="width:100%;aspect-ratio:1"></canvas>`:svgLL(caseState(c.a),set,set==='pll'&&showArrows?pllArrows(c.a):null);
    return `<div class="alg ${learned[c.id]?'learned':''} ${cur&&cur.id===c.id?'sel':''}" data-id="${c.id}" tabindex="0">${pic}<div class="n">${c.t} <span class="mute">${c.sub}</span>${learned[c.id]?' <span class="ok">✓</span>':''}</div><code>${fmtGroups(c.a,set==='f2l'?TRIG_F2L:undefined)}</code></div>`}).join('');
  document.querySelectorAll('#r_algList canvas').forEach(cv=>{const pl=new Player(cv,true);pl.yaw=-0.62;pl.pitch=0.55;const st=caseState(cv.dataset.a);pl.st=st;pl.mask=pairMask(st);pl.draw()});
  const all=items();$('r_learnCount').textContent=`จำได้แล้ว ${all.filter(c=>learned[c.id]).length}/${all.length}`;
},true);
document.querySelectorAll('#r_sets .tab').forEach(b=>b.addEventListener('click',()=>{set=b.dataset.s;filt='all';f2={c:'all',g:'all',l4:f2.l4};render()}));
$('r_filters').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.arw){showArrows=!showArrows;safeStore('rk_arrows',showArrows)}else if(b.dataset.c)f2.c=b.dataset.c;else if(b.dataset.l4)f2.l4=!f2.l4;else filt=b.dataset.k;render()});
$('r_filters').addEventListener('change',e=>{if(e.target.id==='r_group'){f2.g=e.target.value;render()}});

// ---------- player ----------
const P=new Player($('r_cv'));P.scheme=DEFAULT_SCHEME;
let pp={},moves=[],i=0,start=SOLVED,busy=false,setupMoves=[];
const dur=()=>2100-+$('r_speed').value;
const stateAt=k=>{let s=start;for(let j=0;j<k;j++)s=applyMove(s,moves[j]);return s};
// opt.kh: keyhole, [[moves,label],...] played instead of the case's own algorithm (opt.alg)
// opt.pull: moves that first take a piece out of another slot; opt.hide: those slots, whose own pieces are not known
// opt.pre: U turn to do first so the real cube matches the case picture; opt.sch: colours with the chosen slot at the front-right
const open=withDefault(function(id,opt={}){
  queued=0;if(typeof stopPlay==='function')stopPlay();
  let c=items().find(x=>x.id===id);if(!c)return;if(opt.kh)c={...c,a:opt.alg};cur=c;$('algs').classList.remove('empty');
  vs=opt.sch||DEFAULT_SCHEME;scheme=vs;P.scheme=vs;const full=((opt.pull||'')+' '+(opt.pre||'')+' '+c.a+' '+(opt.post||'')).trim();
  pp=opt;start=caseState(full);moves=tokens(full);i=0;P.maskFn=set!=='f2l'?null:opt.hide?.length?st=>{const m=pairMask(st);return m.map((v,i)=>v||(CUBIE[i].length>1&&opt.hide.some(h=>{const k=CUBIE[i].map(j=>st[j]).filter(x=>x!=='D');return k.length===2&&k.every(x=>h.includes(x))})))}:pairMask;P.set(start);
  document.querySelectorAll('#r_algList .alg').forEach(d=>d.classList.toggle('sel',d.dataset.id===id));
  $('r_caseName').textContent=`${set.toUpperCase()} ${opt.kh?'keyhole (แทน '+c.t+')':c.t+(c.sub?' ('+c.sub+')':'')}`;
  $('r_gloss').innerHTML=(opt.kh?'':setGloss(c.a,set==='f2l'?TRIG_F2L:undefined))+glossary(moves);
  {const su=tokens(simplify(invertAlg(full)));setupMoves=su;
   const wasOpen=$('r_setup').querySelector('details')?.open??false;
   $('r_setup').innerHTML=`<details${wasOpen?' open':''}><summary><b>ตั้งเคสนี้เอง</b> (จากลูกที่แก้เสร็จแล้ว)</summary>เริ่มจากลูกที่แก้เสร็จแล้ว ถือเหลืองบน เขียวหน้า แล้วหมุนตามนี้ จะได้เคสนี้พอดี<div class="chips" style="margin:6px 0">${su.map(m=>`<span style="${chipStyle(m)}">${mv(m)}</span>`).join('')}</div><button id="r_setupPlay" style="min-height:36px;padding:4px 12px;font-size:14px">▶ ดูวิธีตั้งเคสบนลูก 3D</button> <span class="mute">(คือสูตรนี้แบบย้อนกลับ)</span></details>`}
  renderBook();
  update();
});
const update=withDefault(function(){
  const n=moves.length;
  $('r_chips').innerHTML=cur?groupChips(cur.a,(m,j)=>`<span data-j="${j}" class="${j<i-1?'done':j===i-1?'cur':''}" style="${chipStyle(m)}">${mv(m)}</span>`,pp.pre,pp.post,set==='f2l'?TRIG_F2L:undefined,pp.pull,pp.kh):'';
  $('r_pBack').disabled=i===0;$('r_pAgain').disabled=i===0;$('r_pNext').disabled=!cur;
  if(!cur)return;
  if(i===0){$('r_stepInfo').textContent=`สูตรนี้มี ${n} ท่า`;$('r_curMove').textContent='พร้อม';$('r_curMove').classList.remove('big');$('r_curMove').style.cssText='font-size:28px';
    $('r_curTitle').textContent=set==='f2l'?`ถือเหลืองบน ${colName('F')}หันเข้าหาตัว`:'หมุนหน้าเหลือง (U) ให้ลูกจริงตรงกับภาพก่อน';$('r_curDesc').textContent=isTouch()?'แล้วแตะ "เริ่ม"':'แล้วกด Space หรือ "เริ่ม"';$('r_pNext').textContent='เริ่ม ▶';}
  else{const m=moves[i-1],e=explain(m);$('r_stepInfo').textContent=`ท่าที่ ${i} จาก ${n}`;
    $('r_curMove').innerHTML=mv(m);$('r_curMove').style.cssText=chipStyle(m);$('r_curMove').classList.add('big');
    $('r_curTitle').textContent=e.t;$('r_curDesc').textContent=spell(m)+' | '+e.d;$('r_pNext').textContent=i>=n?'จบสูตร':'ท่าถัดไป ▶';}
  if(i>=n&&n){$('r_pNext').disabled=true;window.rkPracticed?.()}
  if(i>=1)safeStore('rk_lastcase',{set,id:cur.id});
  // what to do after this case
  const idx=list.findIndex(x=>x.id===cur.id);
  const nextSet={f2l:['oll','ไปหา OLL ต่อ ▶'],oll:['pll','ไปหา PLL ต่อ ▶'],pll:null}[set];
  $('r_caseNav').innerHTML=`<button id="cPrev" ${idx<=0?'disabled':''}>‹ เคสก่อน</button><button id="cNext" ${idx<0||idx>=list.length-1?'disabled':''}>เคสถัดไป ›</button>`+
    (pp.kh?'':`<button id="cLearn">${learned[cur.id]?'✓ จำได้แล้ว':'ติ๊กว่าจำได้'}</button>`)+
    (nextSet?`<button class="pri" id="cStage" style="visibility:${i>=n?'visible':'hidden'}">${nextSet[1]}</button>`:`<span class="ok" style="visibility:${i>=n?'visible':'hidden'};align-self:center">เสร็จทั้งลูกแล้ว!</span>`);
});
// ---------- choose which algorithm this case uses ----------
let bookMsg='';
function renderBook(){const box=$('r_book');box.hidden=!cur||set==='f2l';if(box.hidden)return;
  const L=algOptions(cur.id),R=rateOptions(L.map(x=>x[0])),now=algOf(cur.id);
  const tag=(t,c='')=>`<span class="atag ${c}">${t}</span>`;
  $('r_bookSum').innerHTML=`<b>เปลี่ยนสูตรของเคสนี้</b> <span class="mute">${L.length>1?`มีให้เลือก ${L.length} แบบ`:'หรือพิมพ์สูตรที่ถนัด'}</span>`;
  $('r_opts').innerHTML=L.map(([a,k],j)=>{const r=R[j],on=a===now;
    const turn=[...r.good,...r.hard].join(', ')||'ไม่มีท่าที่เอื้อมยาก',mem=[...r.mg,...r.mh].join(', ')||'ไม่มีชุดที่คุ้นมือ';
    return `<div class="aopt ${on?'on':''}"><div class="aalg">${fmtGroups(a)}</div>
      <div class="row atags">${k==='own'?tag('สูตรของคุณ'):k==='def'?tag('สูตรเดิมของแอป'):''}${r.turnTag==='easy'?tag('บิดง่ายกว่า','g'):r.turnTag==='hard'?tag('บิดยากกว่า','h'):''}${r.memTag==='easy'?tag('จำง่ายกว่า','g'):r.memTag==='hard'?tag('จำยากกว่า','h'):''}</div>
      <div class="awhy"><b>บิด</b> ${r.n} ท่า, ${turn}<br><b>จำ</b> ${mem}</div>
      <div class="row">${on?'<span class="ok">✓ ใช้สูตรนี้อยู่</span>':`<button type="button" data-use="${j}">ใช้สูตรนี้</button>`}${k==='own'?'<button type="button" data-delown="1">ลบ</button>':''}</div></div>`}).join('');
  $('r_ownMsg').innerHTML=bookMsg;bookMsg=''}
const caseLabel=id=>id[0]==='o'?'OLL #'+id.slice(1):id.slice(1)+'-perm';
$('r_opts').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!cur)return;
  if(b.dataset.delown){const own=algBook()[cur.id]?.own;useAlg(cur.id,own===algOf(cur.id)?ALG_DEF[cur.id]:algOf(cur.id),'');return}
  useAlg(cur.id,algOptions(cur.id)[+b.dataset.use][0])});
$('r_ownForm').addEventListener('submit',e=>{e.preventDefault();if(!cur)return;const say=(h,c)=>{$('r_ownMsg').innerHTML=`<span class="${c}">${h}</span>`};
  const r=readAlg($('r_own').value);if(r.err)return say(esc(r.err),'bad');
  if(r.id==='done')return say('สูตรนี้หมุนแล้วไม่เปลี่ยนอะไรเลย','bad');
  if(!r.id)return say('สูตรนี้ใช้กับเคสไหนไม่ได้ เพราะทำให้สองชั้นล่างพัง ลองเช็คว่าพิมพ์ครบไหม','bad');
  if(r.id!==cur.id)return say(`สูตรนี้ใช้ได้ แต่เป็นของ <b>${caseLabel(r.id)}</b> ไม่ใช่ ${caseLabel(cur.id)}`,'bad');
  const same=algOptions(cur.id).find(([a,k])=>k!=='own'&&sameAlg(a,r.alg));
  $('r_own').value='';$('r_own').blur();bookMsg=`<span class="ok">✓ ตรวจแล้ว แก้ ${caseLabel(cur.id)} ได้จริง เปลี่ยนให้แล้ว</span>`;
  same?useAlg(cur.id,same[0]):useAlg(cur.id,r.alg,r.alg)});
window.addEventListener('rk-algs',()=>{render();if(cur&&set!=='f2l')open(cur.id)});
let queued=0;
async function next(){if(!cur||i>=moves.length)return;if(busy){queued=Math.min(queued+1,20);return}busy=true;i++;update();await P.play(moves[i-1],queued?dur()*.5:dur());busy=false;if(queued){queued--;next()}}
async function back(){if(busy||i<=0)return;busy=true;const m=moves[i-1];i--;update();await P.play(invertAlg(m),dur()*.7);busy=false}
async function again(){if(busy||i<=0)return;busy=true;P.set(stateAt(i-1));await new Promise(r=>setTimeout(r,300));await P.play(moves[i-1],dur());busy=false}
var playing=false;
function stopPlay(){playing=false;$('r_pPlay').textContent='▶ เล่นอัตโนมัติ'}
async function playLoop(){if(!cur)return;playing=true;$('r_pPlay').textContent='⏸ หยุด';
  while(busy)await new Promise(r=>setTimeout(r,30));
  if(i>=moves.length){i=0;P.set(start);update();await new Promise(r=>setTimeout(r,500))}
  while(playing&&cur&&i<moves.length){busy=true;i++;update();await P.play(moves[i-1],dur());busy=false;if(playing&&i<moves.length)await new Promise(r=>setTimeout(r,dur()*.35))}
  stopPlay()}
$('r_pPlay').addEventListener('click',()=>playing?stopPlay():playLoop());$('r_pView').addEventListener('click',()=>P.resetView());
$('r_pNext').addEventListener('click',()=>{stopPlay();next()});$('r_pBack').addEventListener('click',()=>{stopPlay();back()});$('r_pAgain').addEventListener('click',()=>{stopPlay();again()});
$('r_chips').addEventListener('click',async e=>{const s=e.target.closest('span[data-j]');if(!s||busy)return;i=+s.dataset.j+1;P.set(stateAt(i));update()});
$('r_caseNav').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  const idx=list.findIndex(x=>x.id===cur.id);
  if(b.id==='cPrev'&&idx>0)open(list[idx-1].id);
  if(b.id==='cNext'&&idx<list.length-1)open(list[idx+1].id);
  if(b.id==='cLearn'){learned[cur.id]=!learned[cur.id];safeStore('rk_learned',learned);window.rkLearnedChanged?.(cur.id,learned[cur.id]);render();update()}
  if(b.id==='cStage'){set={f2l:'oll',oll:'pll'}[set];filt='all';f2.c='all';f2.g='all';render();$('algs').scrollIntoView();$('r_stepInfo').textContent='เลือกเคสที่ตรงกับลูกจริงของคุณ';}
});
$('r_algList').addEventListener('click',e=>{const d=e.target.closest('.alg');if(d){open(d.dataset.id);if(innerWidth<820)scrollTo({top:0,behavior:'smooth'})}});
$('r_algList').addEventListener('keydown',e=>{const d=e.target.closest('.alg');if(d&&e.key==='Enter')open(d.dataset.id)});
addEventListener('keydown',e=>{if($('algs')&&!$('algs').classList.contains('on'))return;if(e.repeat||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))return;
  if(!cur)return;
  if(e.shiftKey&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&/^Arrow(Left|Right)$/.test(e.key)){const k=list.findIndex(x=>x.id===cur.id),n=k+(e.key==='ArrowRight'?1:-1);e.preventDefault();if(k>=0&&list[n])open(list[n].id);return}
  const d=stepKey(e);if(!d)return;e.preventDefault();stopPlay();
  if(d>0){document.activeElement?.blur?.();next()}else back()});
$('r_first').addEventListener('click',()=>{if(list.length)open(list[0].id)});
window.addEventListener('rk-touch',()=>{if(cur&&i===0)update()});
render();update();P.draw();
window.refShow=(s2,id)=>{set=s2;filt='all';f2={c:'all',g:'all',l4:false};render();if(id){open(id);setTimeout(()=>document.querySelector('#r_algList .alg.sel')?.scrollIntoView({block:'center'}),50)}P.resize()};
window.refResize=()=>P.resize();
// the drill ticks a case once it has been recalled across several days
window.rkMarkLearned=id=>{if(learned[id])return false;learned[id]=true;safeStore('rk_learned',learned);window.rkLearnedChanged?.(id,true);render();update();return true};
window.refOpen=(id,opt)=>{const s2={f:'f2l',o:'oll',p:'pll'}[id[0]];if(set!==s2){set=s2;filt='all';render()}if(!list.some(x=>x.id===id)){filt='all';f2={c:'all',g:'all',l4:false};render()}open(id,opt);update();
  setTimeout(()=>document.querySelector('#r_algList .alg.sel')?.scrollIntoView({block:'nearest',behavior:'smooth'}),50)};
document.addEventListener('click',async e=>{if(e.target.id!=='r_setupPlay'||busy||!cur)return;
  busy=true;queued=0;i=0;update();const b=e.target;b.disabled=true;P.set(SOLVED);await new Promise(r=>setTimeout(r,500));
  for(let k=0;k<setupMoves.length;k++){$('r_stepInfo').textContent=`ตั้งเคส ท่าที่ ${k+1} จาก ${setupMoves.length}`;$('r_curMove').innerHTML=mv(setupMoves[k]);$('r_curMove').classList.add('big');$('r_curMove').style.cssText=chipStyle(setupMoves[k]);$('r_curTitle').textContent=explain(setupMoves[k]).t;$('r_curDesc').textContent=spell(setupMoves[k]);
    await P.play(setupMoves[k],Math.max(250,dur()*.6))}
  P.set(start);busy=false;b.disabled=false;update();$('r_stepInfo').textContent='ตั้งเคสเสร็จ ได้เคสนี้แล้ว ลองแก้ด้วยสูตรได้เลย'});
}
