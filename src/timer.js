{
// ===== Speedcubing timer: scramble, hold-to-start, WCA inspection, ao5/ao12 =====
const HOLD_MS=300,INSP_MS=15000;
const TK='rk_times',OK='rk_timer_opts';
let times=safeLoad(TK);if(!Array.isArray(times))times=[];   // {t:ms,p:0|2|-1,s:scramble,d:epoch}
let opts={scr:false,insp:false,hold:true,focus:true,...(safeLoad(OK)||{})};
let scr='',state='idle',holdT=0,holdTimer=null,t0=0,inspT0=0,inspPen=0,raf=0,waitRelease=false,openIdx=-1,clearArm=0;
const pad=$('tPad'),disp=$('tDisp'),hint=$('tHint');
const save=()=>safeStore(TK,times);

// --- scramble: 20 random face turns, no same face twice, no R L R on one axis
function genScramble(n=20){const F='URFDLB',AXIS={U:0,D:0,R:1,L:1,F:2,B:2};const out=[];
  while(out.length<n){const f=F[Math.random()*6|0],a=out[out.length-1]?.[0],b=out[out.length-2]?.[0];
    if(f===a)continue;if(a&&b&&AXIS[f]===AXIS[a]&&AXIS[a]===AXIS[b])continue;
    out.push(f+['',"'",'2'][Math.random()*3|0])}
  return out.join(' ')}
function newScramble(){scr=genScramble();$('tScr').innerHTML=fmtAlg(scr);
  const st=applyAlg(SOLVED,scr),pos={U:[0,3],L:[3,0],F:[3,3],R:[3,6],B:[3,9],D:[6,3]},cells=new Array(108).fill(null);
  for(const f of FACES){const [r0,c0]=pos[f],base=FACES.indexOf(f)*9;for(let i=0;i<9;i++)cells[(r0+(i/3|0))*12+c0+i%3]=base+i}
  $('tNet').innerHTML=cells.map(i=>i===null?'<span></span>':`<b style="background:${withStd(()=>faceHex(st[i]))}"></b>`).join('')}
const withStd=fn=>{const k=scheme;scheme=DEFAULT_SCHEME;try{return fn()}finally{scheme=k}};

// --- formatting & stats
const val=x=>x.p===-1?Infinity:x.t+(x.p===2?2000:0);
function fmt(ms){if(ms==null)return '–';if(ms===Infinity)return 'DNF';const cs=Math.floor(ms/10),s=Math.floor(cs/100),c=String(cs%100).padStart(2,'0');
  return s>=60?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}.${c}`:`${s}.${c}`}
const fmtX=x=>x.p===-1?`DNF <span class="mute">(${fmt(x.t)})</span>`:fmt(val(x))+(x.p===2?'+':'');
function avg(list){const v=list.map(val).sort((a,b)=>a-b).slice(1,-1);return v.includes(Infinity)?Infinity:v.reduce((a,b)=>a+b,0)/v.length}
function aoN(n,end=times.length){return end<n?null:avg(times.slice(end-n,end))}
function bestAo(n){let b=null;for(let e=n;e<=times.length;e++){const a=aoN(n,e);if(b===null||a<b)b=a}return b}

function render(){
  const ok=times.filter(x=>x.p!==-1).map(val),best=times.length?Math.min(...times.map(val)):null;
  const mean=ok.length?ok.reduce((a,b)=>a+b,0)/ok.length:null;
  $('tCount').textContent=`ทั้งหมด ${times.length} ครั้ง`;
  $('tStats').innerHTML=`<span></span><span class="mute">ตอนนี้</span><span class="mute">ดีที่สุด</span>
    <span>เดี่ยว</span><b>${times.length?fmt(val(times[times.length-1])):'–'}</b><b>${fmt(best)}</b>
    <span>ao5</span><b>${fmt(aoN(5))}</b><b>${fmt(bestAo(5))}</b>
    <span>ao12</span><b>${fmt(aoN(12))}</b><b>${fmt(bestAo(12))}</b>
    <span>เฉลี่ยรวม</span><b>${fmt(mean)}</b><span></span>`;
  $('tList').innerHTML=times.map((x,i)=>i).reverse().map(i=>{const x=times[i];
    return `<li data-i="${i}"><button class="ti" aria-expanded="${i===openIdx}"><span class="n">${i+1}.</span><span class="v">${fmtX(x)}</span><span class="mute">ao5 ${fmt(aoN(5,i+1))}</span></button>${i===openIdx?
    `<div class="det"><code>${fmtAlg(x.s||'')}</code>${penRow(i)}</div>`:''}</li>`}).join('')||'<li class="mute">ยังไม่มีเวลา กดค้างที่ตัวเลขแล้วปล่อยเพื่อเริ่ม</li>';
  const L=$('tLastPen');L.hidden=!times.length||state!=='idle';if(times.length)L.innerHTML=penRow(times.length-1,true);
  $('tClear').textContent=clearArm?'กดอีกครั้งเพื่อยืนยันลบทั้งหมด':'ล้างเวลาทั้งหมด';$('tClear').disabled=!times.length;
}
function penRow(i,short){const p=times[i].p;return `<div class="row tpen" data-i="${i}">${short?'<span class="mute">ครั้งล่าสุด:</span>':''}
  <button data-p="0" aria-pressed="${p===0}">OK</button><button data-p="2" aria-pressed="${p===2}">+2</button><button data-p="-1" aria-pressed="${p===-1}">DNF</button>
  <button data-del="1">ลบ</button>${short||!times[i].s?'':'<button data-solve="1">ดูวิธีแก้</button>'}</div>`}
function onPen(e){const b=e.target.closest('button');const r=e.target.closest('.tpen');if(!b||!r||!b.closest('.tpen'))return;const i=+r.dataset.i;if(!times[i])return;
  if(b.dataset.solve){window.rkSolveScramble?.(times[i].s);return}
  if(b.dataset.del){times.splice(i,1);openIdx=-1}else times[i].p=+b.dataset.p;
  save();render();if(i===times.length&&b.dataset.del)showIdle()}
$('tList').addEventListener('click',e=>{if(e.target.closest('.tpen'))return onPen(e);const li=e.target.closest('li[data-i]');if(!li)return;const i=+li.dataset.i;openIdx=openIdx===i?-1:i;render()});
$('tLastPen').addEventListener('click',onPen);
$('tClear').addEventListener('click',()=>{if(!clearArm){clearArm=setTimeout(()=>{clearArm=0;render()},4000);render();return}
  clearTimeout(clearArm);clearArm=0;times=[];openIdx=-1;save();render();showIdle()});
$('tNew').addEventListener('click',e=>{e.currentTarget.blur();newScramble()});
$('tSolve').addEventListener('click',()=>window.rkSolveScramble?.(scr));
document.querySelectorAll('#tOpts input').forEach(c=>{c.checked=!!opts[c.dataset.o];c.addEventListener('change',()=>{opts[c.dataset.o]=c.checked;safeStore(OK,opts);c.blur();applyOpts();showIdle()})});
function applyOpts(){$('tScrBox').hidden=!opts.scr;document.body.classList.toggle('tfocus',!!opts.focus)}

// --- state machine: idle -> (inspect) -> hold -> ready -> running -> idle
const touchy=matchMedia('(pointer:coarse)').matches;
function setCls(...c){pad.className='card '+c.join(' ')}
function showIdle(){state='idle';setCls();document.body.classList.remove('timing');
  disp.textContent=times.length?fmt(val(times[times.length-1])):'0.00';
  const k=touchy?'แตะ':'กด Space ',how=opts.hold?`${k}ค้างจนตัวเลขเป็นสีเขียว แล้วปล่อย`:`${k}แล้วปล่อย`;
  hint.textContent=opts.insp?`${k} 1 ครั้งเพื่อเริ่มเวลาดู 15 วิ แล้ว${how}เพื่อเริ่มจับเวลา`:`${how}เพื่อเริ่ม ${touchy?'แตะ':'กดปุ่ม'}อะไรก็ได้เพื่อหยุด`;render()}
function inspTick(){if(state!=='insp'&&!(state==='hold'||state==='ready')||!inspT0)return;const e=performance.now()-inspT0;
  if(state==='insp'){const left=Math.ceil((INSP_MS-e)/1000);disp.textContent=left>0?left:(e<INSP_MS+2000?'+2':'DNF');
    pad.classList.toggle('w8',e>=8000);pad.classList.toggle('w12',e>=12000)}
  raf=requestAnimationFrame(inspTick)}
function startInsp(){state='insp';inspT0=performance.now();setCls('insp');document.body.classList.add('timing');hint.textContent=(touchy?'แตะ':'กด Space ')+(opts.hold?'ค้างจนเป็นสีเขียว ':' ')+'แล้วปล่อยเพื่อเริ่ม'+(touchy?'':' (Esc = ยกเลิก)');cancelAnimationFrame(raf);inspTick()}
function press(){if(waitRelease)return;
  if(state==='running')return stop();
  if(state==='idle'&&opts.insp){waitRelease=true;return startInsp()}
  if(state!=='idle'&&state!=='insp')return;
  const from=state;state='hold';setCls('hold',from==='insp'?'insp':'');if(from==='idle'){inspT0=0;disp.textContent='0.00'}
  holdTimer=setTimeout(()=>{if(state==='hold'){state='ready';setCls('ready');if(!inspT0)disp.textContent='0.00'}},opts.hold?HOLD_MS:0)}
function release(){if(waitRelease){waitRelease=false;return}
  if(state==='hold'){clearTimeout(holdTimer);if(inspT0){state='insp';setCls('insp');}else showIdle();return}
  if(state==='ready')go()}
function go(){const e=inspT0?performance.now()-inspT0:0;inspPen=!inspT0?0:e>INSP_MS+2000?-1:e>INSP_MS?2:0;
  state='running';setCls();document.body.classList.add('timing');hint.textContent=touchy?'แตะที่ไหนก็ได้เพื่อหยุด':'กดปุ่มอะไรก็ได้เพื่อหยุด';t0=performance.now();cancelAnimationFrame(raf);
  const tick=()=>{if(state!=='running')return;disp.textContent=fmt(performance.now()-t0);raf=requestAnimationFrame(tick)};tick()}
function stop(){const t=Math.round(performance.now()-t0);cancelAnimationFrame(raf);waitRelease=true;
  times.push({t,p:inspPen,s:opts.scr?scr:'',d:Date.now()});save();window.rkTimeAdded?.(times);inspT0=0;newScramble();showIdle();
  disp.innerHTML=times.length?fmtX(times[times.length-1]).replace(/<span.*/,''):'0.00'}
function cancel(){clearTimeout(holdTimer);cancelAnimationFrame(raf);inspT0=0;waitRelease=false;showIdle()}

const onTab=()=>$('timer').classList.contains('on');
const typing=()=>/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'')&&document.activeElement.type!=='checkbox';
addEventListener('keydown',e=>{if(!onTab()||typing())return;
  if(state==='running'){e.preventDefault();if(!e.repeat)stop();return}
  if(e.key==='Escape'&&state!=='idle'){e.preventDefault();return cancel()}
  if(e.code!=='Space')return;e.preventDefault();document.activeElement?.blur?.();if(!e.repeat)press()});
addEventListener('keyup',e=>{if(!onTab()||typing())return;if(e.code==='Space'){e.preventDefault();release()}else if(waitRelease&&state==='idle')waitRelease=false});
pad.addEventListener('pointerdown',e=>{if(e.button>0)return;if(e.target.closest('button'))return;e.preventDefault();if(state!=='running')press()});
addEventListener('pointerdown',e=>{if(onTab()&&state==='running'){e.preventDefault();stop()}},true);
addEventListener('pointerup',e=>{if(onTab()&&(state!=='idle'||waitRelease)&&!e.target.closest?.('#tLastPen'))release()});
addEventListener('pointercancel',()=>{if(onTab()&&state==='hold')release()});
pad.addEventListener('contextmenu',e=>e.preventDefault());
window.timerShown=()=>{if(state!=='idle')cancel()};
window.__timer={get state(){return state},get times(){return times},get scr(){return scr},fmt,aoN};

applyOpts();newScramble();showIdle();
}
