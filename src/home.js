{
// ===== Home tab: 4LLL goal, timer stats, continue-case, practice streak, small badges =====
// Everything here is read from what the app already stores; nothing is made up.
const L4={pllC:['T','Y'],pllE:['Ua','Ub','H','Z'],ollE:[44,45],ollC:[21,22,23,24,25,26,27]};
const STEPS=[['PLL มุม (2 สูตร)',L4.pllC.map(n=>'p'+n)],['PLL ขอบ (4 สูตร)',L4.pllE.map(n=>'p'+n)],['OLL ขอบ (2 สูตร)',L4.ollE.map(n=>'o'+n)],['OLL มุม (7 สูตร)',L4.ollC.map(n=>'o'+n)]];
const day=(t=Date.now())=>{const d=new Date(t);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const prevDay=s=>{const [y,m,d]=s.split('-').map(Number);return day(new Date(y,m-1,d-1).getTime())};
const learned=()=>safeLoad('rk_learned')||{};
const times=()=>{const t=safeLoad('rk_times');return Array.isArray(t)?t:[]};
const val=x=>x.p===-1?Infinity:x.t+(x.p===2?2000:0);
const fmt=ms=>{if(ms==null)return '–';if(ms===Infinity)return 'DNF';const cs=Math.floor(ms/10),s=Math.floor(cs/100),c=String(cs%100).padStart(2,'0');return s>=60?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}.${c}`:`${s}.${c}`};
const ao=(arr,n,end=arr.length)=>{if(end<n)return null;const v=arr.slice(end-n,end).map(val).sort((a,b)=>a-b).slice(1,-1);return v.includes(Infinity)?Infinity:v.reduce((a,b)=>a+b,0)/v.length};

// --- practice days: a day counts only when you actually practised (see rkPracticed callers)
function days(){const d=safeLoad('rk_days');return Array.isArray(d)?d:[]}
function streak(){const set=new Set(days());let cur=day();if(!set.has(cur))cur=prevDay(cur);let n=0;while(set.has(cur)){n++;cur=prevDay(cur)}
  const all=[...set].sort();let best=0,run=0,last=null;for(const s of all){run=last&&prevDay(s)===last?run+1:1;best=Math.max(best,run);last=s}return {n,best,today:set.has(day())}}
window.rkPracticed=()=>{const d=days(),t=day();if(d.includes(t))return;d.push(t);safeStore('rk_days',d.slice(-400));
  const s=streak();if(s.n>=2)toast(`ฝึกติดกัน ${s.n} วันแล้ว`,'flame');if(document.getElementById('home').classList.contains('on'))render()};

// --- small badge that pops up at the bottom
const tqueue=[];let tbusy=false;
function toast(msg,icon='check'){tqueue.push([msg,icon]);if(!tbusy)tnext()}
function tnext(){const it=tqueue.shift();if(!it){tbusy=false;return}tbusy=true;let el=$('rkToast');if(!el){el=document.createElement('div');el.id='rkToast';el.setAttribute('role','status');document.body.appendChild(el)}
  el.innerHTML=ic(it[1])+' '+esc(it[0]);el.classList.add('on');setTimeout(()=>{el.classList.remove('on');setTimeout(tnext,300)},2600)}
window.rkToast=toast;
// called by the timer right after a solve is saved
window.rkTimeAdded=list=>{const x=list[list.length-1];if(x.p===-1)return;window.rkPracticed();
  const prev=list.slice(0,-1).map(val);if(prev.length&&val(x)<Math.min(...prev))toast(`ทำลายสถิติ! ${fmt(val(x))} วินาที`,'trophy');
  if(list.length>=6){const a=ao(list,5),pa=Math.min(...list.slice(0,-1).map((_,i)=>ao(list,5,i+1)).filter(v=>v!=null));if(a<pa)toast(`ao5 ดีที่สุดใหม่ ${fmt(a)}`,'trend')}};
// called by the formula tab when a case is ticked as learned
window.rkLearnedChanged=(id,on)=>{if(!on)return;const l=learned();for(const [name,ids] of STEPS)if(ids.includes(id)&&ids.every(k=>l[k]))toast(`จำ ${name.split(' (')[0]} ครบแล้ว!`,'check');
  if(STEPS.every(([,ids])=>ids.every(k=>l[k])))toast('จำ 4LLL ครบทุกสูตรแล้ว!','trophy')};

function caseInfo(lc){if(!lc)return null;const [set,id]=[lc.set,lc.id];
  if(set==='oll'){const c=OLL.find(x=>'o'+x[0]===id);return c&&{name:`OLL #${c[0]}`,a:c[2],pic:'oll'}}
  if(set==='pll'){const c=PLL.find(x=>'p'+x[0]===id);return c&&{name:`${c[0]}-perm`,a:c[1],pic:'pll'}}
  const i=+id.slice(1);const c=F2L[i];return c&&{name:`F2L #${i+1}`,a:c[1],pic:null}}

function render(){
  const l=learned(),T=times(),s=streak();
  // first visit: nothing practised yet, so show where to start instead of a page of zeros
  const fresh=!T.length&&!days().length&&!safeLoad('rk_lastcase')&&!Object.values(l).some(Boolean);
  $('hNew').hidden=!fresh;$('hDash').hidden=fresh;
  // backup reminder: only once there is something worth keeping
  const lb=safeLoad('rk_lastbackup'),age=lb?Math.floor((Date.now()-lb)/864e5):null,has=T.length>=10||Object.values(l).filter(Boolean).length>=3;
  $('hBackup').hidden=!(has&&(age===null||age>=7));
  $('hBackup').innerHTML=`${ic('download')}<span>${age===null?'ยังไม่เคยสำรองข้อมูล':`สำรองข้อมูลล่าสุด ${age} วันก่อน`} ถ้าล้างประวัติเบราว์เซอร์ เวลาและสูตรที่ติ๊กไว้จะหายหมด</span><button class="pri" id="hBackupBtn" type="button">สำรองเลย</button>`;
  // goal
  const all=STEPS.flatMap(x=>x[1]),got=all.filter(k=>l[k]).length,nextI=STEPS.findIndex(([,ids])=>!ids.every(k=>l[k]));
  $('hGoal').innerHTML=`<span class="pill">เป้าหมายตอนนี้</span><h3>ครบ 4LLL (เลเยอร์สุดท้าย 4 ขั้น)</h3>
    <div class="bar"><i style="width:${got/all.length*100}%"></i></div><div class="mute">จำได้แล้ว ${got} จาก ${all.length} สูตร${got<all.length?`, เหลืออีก ${all.length-got}`:' ครบแล้ว!'}</div>
    <div class="hsteps">${STEPS.map(([n,ids],k)=>{const g=ids.filter(x=>l[x]).length;return `<button class="hstep ${g===ids.length?'done':k===nextI?'next':''}" data-step="${k}"><b>${g===ids.length?'✓':k+1}</b><span>${n}</span><small>${g}/${ids.length}</small></button>`}).join('')}</div>`;
  const due=window.rkDueCount?.()||0;$('hDue').textContent=due?`ถึงเวลาทวน ${due} เคส`:'';
  // stats
  const today=T.filter(x=>day(x.d)===day()).length,valid=T.map(val).filter(v=>v<Infinity);
  const best=valid.length?Math.min(...valid):null,cur5=ao(T,5),prev5=T.length>=6?ao(T,5,T.length-1):null;
  const dlt=cur5!=null&&prev5!=null&&cur5<Infinity&&prev5<Infinity?cur5-prev5:null;
  $('hStats').innerHTML=`<div class="card hstat"><span class="mute">${ic("trophy")} ดีที่สุด</span><b>${fmt(best)}</b><span class="mute">วินาที</span></div>
    <div class="card hstat"><span class="mute">${ic("trend")} ao5 ตอนนี้</span><b>${fmt(cur5)}</b><span class="mute" style="${dlt!=null&&dlt<0?'color:var(--good)':''}">${dlt==null?(T.length<5?`จับอีก ${5-T.length} ครั้งถึงจะมี`:'&nbsp;'):dlt<0?`เร็วขึ้น ${fmt(-dlt)} วิ จากครั้งก่อน`:`ช้าลง ${fmt(dlt)} วิ จากครั้งก่อน`}</span></div>
    <div class="card hstat"><span class="mute">${ic("timer")} วันนี้จับเวลา</span><b>${today}</b><span class="mute">ครั้ง</span></div>
    <div class="card hstat"><span class="mute">${ic("flame")} ฝึกติดกัน</span><b>${s.n} <small>วัน</small></b><span class="mute">${s.today?'วันนี้ฝึกแล้ว ✓':s.n?'ฝึกวันนี้เพื่อต่อสถิติ':'เริ่มนับวันแรกได้เลย'}<br>นานสุด ${s.best} วัน</span></div>`;
  // continue
  const lc=safeLoad('rk_lastcase'),ci=caseInfo(lc);
  $('hCont').innerHTML=ci?`<div class="hcase">${ci.pic?`<div class="hpic">${withStdH(()=>svgLL(applyAlg(SOLVED,invertAlg(ci.a)),ci.pic))}</div>`:''}<div style="flex:1;min-width:0"><b style="font-size:18px">${ci.name}</b>${l[lc.id]?' <span class="ok">✓ จำได้แล้ว</span>':''}
     <div class="chips" style="margin:8px 0">${groupChips(ci.a,m=>`<span style="${withStdH(()=>chipStyle(m))}">${mv(m)}</span>`,'','',ci.pic?undefined:TRIG_F2L)}</div>
     <button class="pri" id="hOpen">▶ เปิดฝึกต่อ</button></div></div>`
    :`<p class="mute" style="margin:0">ยังไม่มีเคสที่ฝึกค้างไว้ ลองเปิดสูตรในแท็บสูตรสักเคส แล้วจะขึ้นตรงนี้</p><button class="pri" id="hOpen2" style="margin-top:8px">ไปหน้าสูตร PLL</button>`;
  // learned per set
  const cnt=p=>Object.keys(l).filter(k=>l[k]&&k[0]===p).length;
  $('hSets').innerHTML=[['PLL','p',21,'var(--acc)'],['OLL','o',57,'#facc15'],['F2L','f',41,'#60a5fa']].map(([n,p,tot,c])=>`<div><div class="row" style="justify-content:space-between;font-weight:600"><span>${n}</span><span>${cnt(p)} / ${tot}</span></div><div class="bar"><i style="width:${cnt(p)/tot*100}%;background:${c}"></i></div></div>`).join('');
  // per-stage split times (only solves timed with splits on)
  const SP=T.filter(x=>x.sp&&x.p!==-1).slice(-12);$('hSplitBox').hidden=!SP.length;
  if(SP.length){const N=['Cross','F2L','OLL','PLL'],C=['#c084fc','#60a5fa','#facc15','var(--acc)'];
    const mn=(arr,k)=>{const v=arr.map(x=>x.sp[k]).filter(v=>v!=null);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null};
    const m=N.map((_,k)=>mn(SP,k)),tot=m.reduce((a,b)=>a+(b||0),0),big=m.indexOf(Math.max(...m.map(v=>v||0)));
    const prev=T.filter(x=>x.sp&&x.p!==-1).slice(-24,-12),pm=prev.length>=5?N.map((_,k)=>mn(prev,k)):null;
    $('hSplit').innerHTML=`<div class="hspbar">${m.map((v,k)=>`<i style="flex:${v||0};background:${C[k]}"></i>`).join('')}</div>
      <div class="hspgrid">${N.map((n,k)=>`<div><span class="mute"><i class="dot" style="background:${C[k]}"></i>${n}</span><b>${fmt(m[k])}</b><span class="mute">${m[k]==null?'':Math.round(m[k]/tot*100)+'%'}${pm&&pm[k]!=null&&m[k]!=null?` ${m[k]<=pm[k]?'<span style="color:var(--good)">−':'<span>+'}${fmt(Math.abs(m[k]-pm[k]))}</span>`:''}</span></div>`).join('')}</div>
      <div class="mute" style="margin-top:6px;font-size:13px">เฉลี่ย ${SP.length} ครั้งล่าสุดที่แบ่งช่วง ช่วงที่กินเวลามากสุดคือ <b style="color:var(--ink)">${N[big]}</b>${pm?' ตัวเลข +/− เทียบกับ 12 ครั้งก่อนหน้า':''}</div>`}
  // last 12 times
  const last=T.slice(-12),vs=last.map(val).filter(v=>v<Infinity),mx=Math.max(...vs,1),mn=vs.length?Math.min(...vs):0;
  $('hSpark').innerHTML=last.length?`<div class="spark">${last.map(x=>{const v=val(x);return `<i class="${v===mn?'best':''}${v===Infinity?' dnf':''}" style="height:${v===Infinity?100:Math.max(8,v/mx*100)}%" title="${fmt(v)}"></i>`}).join('')}</div><div class="mute" style="margin-top:6px">แท่งเขียว = เร็วที่สุดใน ${last.length} ครั้งนี้ ยิ่งแท่งเตี้ยยิ่งเร็ว</div>`
    :'<p class="mute" style="margin:0">ยังไม่มีเวลา ไปที่แท็บจับเวลาแล้วลองแก้สักลูก</p>';
  // 14-day strip
  const ds=new Set(days());let strip='';for(let k=13;k>=0;k--){const d=new Date();d.setDate(d.getDate()-k);const key=day(d.getTime());strip+=`<i class="${ds.has(key)?'on':''}${k===0?' today':''}" title="${key}"></i>`}
  $('hDays').innerHTML=strip;
}
const withStdH=fn=>{const k=scheme;scheme=DEFAULT_SCHEME;try{return fn()}finally{scheme=k}};
const go=t=>document.querySelector(`nav .tab[data-t="${t}"]`).click();
$('home').addEventListener('click',e=>{
  if(e.target.closest('#hOpen')){const lc=safeLoad('rk_lastcase');go('algs');window.refShow(lc.set,lc.id);return}
  if(e.target.closest('#hBackupBtn')){$('uiExport').click();return}
  if(e.target.closest('#hOpen2')){go('algs');window.refShow('pll');return}
  const st=e.target.closest('[data-step]');if(st){const ids=STEPS[+st.dataset.step][1],l=learned();const id=ids.find(k=>!l[k])||ids[0];go('algs');window.refShow(id[0]==='p'?'pll':'oll',id);return}
  if(e.target.closest('[data-random]')){$('btnScramble').click();return}
  const q=e.target.closest('[data-go]');if(q)go(q.dataset.go)});
window.homeShown=render;
setTimeout(()=>{if($('home').classList.contains('on'))render()});
}
