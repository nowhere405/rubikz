{
// ===== PROTOTYPE: 7-day free trial + one-time unlock (MOCK, no real payment) =====
// Single switch. false = personal version: nothing below runs, the app behaves exactly as before.
// tools/build.py builds index.html with this as written here and trial.html with it forced on.
const RK_TRIAL=false;
if(RK_TRIAL){
const KEY='rk_trial',DAYS=7,PRICE=249,DEMO_CODE='RUBIKZ-DEMO';
const day=(t=Date.now())=>{const d=new Date(t);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
let S={days:[],unlocked:false,warned:'',...(safeLoad(KEY)||{})};
const save=()=>safeStore(KEY,S);
// A day counts only once the app is actually used that day (first tap/key), not just opened.
const prev=()=>S.days.filter(d=>d!==day());
const dayNo=()=>prev().length+1;                 // which trial day today is (or would be once used)
const left=()=>Math.max(0,DAYS-dayNo());         // full days left after today
const locked=()=>!S.unlocked&&dayNo()>DAYS;
window.rkTrial={locked,state:()=>({...S,dayNo:dayNo(),left:left()})};

ICONS.lock='<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>';
ICONS.gift='<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v9h14v-9"/><path d="M12 8C10 4 6 4 7.5 7 8 8 12 8 12 8zM12 8c2-4 6-4 4.5-1-.5 1-4.5 1-4.5 1z"/>';

// Locked features are switched off as timer.js / drill.js read their saved options (this file is built first).
// Only what they read is masked, nothing is written, so the personal index.html on the same site keeps its settings.
if(locked()){const load0=safeLoad;safeLoad=k=>{const v=load0(k);
  if(k==='rk_timer_opts'&&v)return {...v,split:false};
  if(k==='rk_drill_opts'&&v)return {...v,set:v.set==='f2l'?'pll':v.set,pool:'l4'};return v}}

const PRO=[['จับเวลาแยกช่วง Cross, F2L, OLL, PLL','พร้อมการ์ดเวลาแต่ละช่วงในหน้าแรก'],['ฝึกจำเคส OLL 57 และ PLL 21 ครบทุกเคส','ฟรีฝึกได้เฉพาะ 15 เคสของ 4LLL'],['หาคู่ F2L','ฝึกมองหาคู่ที่ใส่ง่ายที่สุด']];
const FREE=['สแกนลูกบาศก์ + วิธีแก้ทีละท่า','สูตร F2L, OLL, PLL ทั้งหมด + ลูก 3D','จับเวลาแบบปกติ + สถิติ','ฝึกจำเคส 4LLL','สำรอง / นำเข้าข้อมูล'];

// ---------- progress summary from data the app already keeps ----------
const val=x=>x.p===-1?Infinity:x.t+(x.p===2?2000:0);
const f2=ms=>(ms/1000).toFixed(2);
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
function progress(){const out=[],T=(safeLoad('rk_times')||[]).filter(x=>x.p!==-1);
  const sp=T.filter(x=>x.sp&&x.sp[1]!=null);
  if(sp.length>=4){const n=Math.min(5,Math.floor(sp.length/2)),a=mean(sp.slice(0,n).map(x=>x.sp[1])),b=mean(sp.slice(-n).map(x=>x.sp[1]));
    out.push(['F2L',b<a?`เร็วขึ้น ${f2(a-b)} วิ`:`ช้าลง ${f2(b-a)} วิ`,`เฉลี่ย ${n} ครั้งแรก ${f2(a)} วิ เทียบ ${n} ครั้งล่าสุด ${f2(b)} วิ`,b<a])}
  if(T.length>=4){const n=Math.min(5,Math.floor(T.length/2)),a=mean(T.slice(0,n).map(val)),b=mean(T.slice(-n).map(val)),best=Math.min(...T.map(val));
    out.push(['ทั้งลูก',b<a?`เร็วขึ้น ${f2(a-b)} วิ`:`ช้าลง ${f2(b-a)} วิ`,`เฉลี่ยจาก ${f2(a)} เหลือ ${f2(b)} วิ, ดีที่สุด ${f2(best)} วิ`,b<a])}
  const l=safeLoad('rk_learned')||{},nl=Object.values(l).filter(Boolean).length;if(nl)out.push(['สูตรที่จำได้',`${nl} สูตร`,'ติ๊กไว้ในแท็บสูตร',true]);
  const dr=Object.values(safeLoad('rk_drill')||{}),ok=dr.reduce((a,s)=>a+s.ok,0),bad=dr.reduce((a,s)=>a+s.bad,0);
  if(ok+bad)out.push(['ฝึกจำเคส',`ถูก ${Math.round(ok/(ok+bad)*100)}%`,`จาก ${ok+bad} ข้อ`,true]);
  const pd=(safeLoad('rk_days')||[]).length;if(pd)out.push(['วันที่ฝึกจริง',`${pd} วัน`,'',true]);
  return out}
const progHtml=()=>{const p=progress();return p.length?`<div class="tvProg">${p.map(([k,v,d,g])=>`<div><span class="mute">${k}</span><b style="${g?'color:var(--good)':''}">${v}</b><small class="mute">${d}</small></div>`).join('')}</div>`
  :'<p class="mute" style="margin:0">ยังไม่มีข้อมูลพอจะสรุป ลองจับเวลาแบบแยกช่วงสักสองสามครั้ง แล้วจะเห็นว่า F2L เร็วขึ้นแค่ไหน</p>'};

// ---------- UI ----------
const css=document.createElement('style');css.textContent=`
.tvChip{min-height:34px;padding:2px 12px;border-radius:99px;font-size:14px;display:inline-flex;align-items:center;gap:6px;margin-left:auto;margin-right:8px}
.tvChip.warn{border-color:#facc15;color:#facc15}.tvChip.off{border-color:var(--acc);color:var(--acc)}
.tvWrap{position:fixed;inset:0;z-index:60;background:#000a;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px}
.tvBox{background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:18px;max-width:620px;width:100%;padding:20px 22px;box-shadow:0 20px 60px -10px #000}
.tvMock{background:repeating-linear-gradient(45deg,#facc1522 0 10px,transparent 10px 20px);border:1px dashed #facc15;color:#facc15;border-radius:10px;padding:6px 10px;font-size:13px;font-weight:600;margin-bottom:12px}
.tvPrice{font:800 40px/1 var(--mono);margin:6px 0 2px}.tvPrice small{font:600 15px var(--mono);color:var(--mute)}
.tvCols{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0}@media(max-width:560px){.tvCols{grid-template-columns:1fr}}
.tvCols ul{margin:6px 0 0;padding-left:18px}.tvCols li{margin:4px 0}.tvCols li small{display:block;color:var(--mute)}
.tvProg{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:8px 0}
.tvProg>div{border:1px solid var(--line);border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;gap:2px}.tvProg b{font-size:19px}.tvProg small{font-size:12px}
.tvCode{display:flex;gap:8px;margin-top:10px}.tvCode input{flex:1;min-height:44px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);padding:0 12px;font:inherit;text-transform:uppercase}
.tvDev{margin-top:14px;border-top:1px dashed var(--line);padding-top:10px;font-size:14px}.tvDev button{min-height:34px;padding:2px 10px;font-size:13px;margin:4px 4px 0 0}
body.rkLock #drill [data-set="f2l"]::after,body.rkLock #drill [data-pool="learned"]::after,body.rkLock #drill [data-pool="all"]::after,body.rkLock .tvLockLbl::after{content:"";display:inline-block;width:13px;height:13px;margin-left:6px;vertical-align:-1px;background:currentColor;opacity:.75;
  -webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.4'%3E%3Crect x='4' y='11' width='16' height='10' rx='2'/%3E%3Cpath d='M8 11V7a4 4 0 0 1 8 0v4'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.4'%3E%3Crect x='4' y='11' width='16' height='10' rx='2'/%3E%3Cpath d='M8 11V7a4 4 0 0 1 8 0v4'/%3E%3C/svg%3E") center/contain no-repeat}
body.rkLock #tSplit{display:none}
#hSplitBox{position:relative}body.rkLock #hSplit{filter:blur(6px);pointer-events:none;user-select:none}
.tvOver{display:none}body.rkLock .tvOver{display:flex;position:absolute;inset:40px 0 0;align-items:center;justify-content:center;z-index:2}
`;document.head.appendChild(css);

const chip=document.createElement('button');chip.type='button';chip.className='tvChip';
document.querySelector('header .uiwrap').before(chip);
const banner=document.createElement('div');banner.className='hbackup';banner.hidden=true;
$('hBackup').before(banner);
const over=document.createElement('div');over.className='tvOver';over.innerHTML=`<button class="pri" type="button" data-tv="open">${ic('lock')} ปลดล็อกเพื่อดูเวลาแต่ละช่วง</button>`;
$('hSplitBox').appendChild(over);
document.querySelector('#tOpts input[data-o="split"]')?.parentElement.classList.add('tvLockLbl');

function paint(){
  document.body.classList.toggle('rkLock',locked());
  const n=dayNo(),l=left();
  chip.className='tvChip'+(locked()?' off':(!S.unlocked&&l<=2)?' warn':'');
  chip.innerHTML=S.unlocked?`${ic('check')} ปลดล็อกแล้ว`:locked()?`${ic('lock')} หมดช่วงทดลอง`:`${ic('gift')} ทดลองใช้ วันที่ ${Math.min(n,DAYS)}/${DAYS}`;
  if(S.unlocked||(!locked()&&l>2)){banner.hidden=true;return}
  banner.hidden=false;
  banner.innerHTML=locked()?`${ic('lock')}<span>หมดช่วงทดลอง 7 วันแล้ว สแกน สูตร และจับเวลายังใช้ฟรีได้ตลอด ส่วนจับเวลาแยกช่วงกับฝึกจำทุกเคสต้องปลดล็อก</span><button class="pri" type="button" data-tv="open">ดูราคา</button>`
    :`${ic('gift')}<span>${l===0?'วันนี้เป็นวันสุดท้ายของช่วงทดลอง':`ช่วงทดลองเหลืออีก ${l} วันใช้งาน (ไม่นับวันนี้)`} ดูว่า 5 วันที่ผ่านมาเก่งขึ้นแค่ไหน</span><button class="pri" type="button" data-tv="open">ดูสรุป</button>`}

let wrap=null;
function open(why){
  close();wrap=document.createElement('div');wrap.className='tvWrap';wrap.setAttribute('role','dialog');wrap.setAttribute('aria-modal','true');
  const n=dayNo(),l=left();
  const head=S.unlocked?'ปลดล็อกแล้ว ขอบคุณที่สนับสนุน':locked()?'หมดช่วงทดลองใช้แล้ว':l<=2?`ช่วงทดลองเหลืออีก ${l} วัน`:`ทดลองใช้ฟรี วันที่ ${n} จาก ${DAYS}`;
  wrap.innerHTML=`<div class="tvBox">
    <div class="tvMock">ตัวอย่างหน้าจ่ายเงิน (MOCK) ยังไม่มีการเก็บเงินจริง ปุ่มด้านล่างแค่จำลองการปลดล็อกในเบราว์เซอร์นี้</div>
    ${why?`<p class="pill" style="margin:0 0 8px">${ic('lock')} ${esc(why)} ใช้ได้หลังปลดล็อก</p>`:''}
    <h2 style="margin:0">${head}</h2>
    <p class="mute" style="margin:4px 0 0">นับเฉพาะวันที่เปิดใช้จริง วันที่ไม่ได้เปิดแอปไม่เสียวันทดลอง</p>
    <h3 style="margin:16px 0 0">ช่วงทดลองที่ผ่านมา</h3>${progHtml()}
    <div class="tvCols"><div class="card" style="margin:0"><b>ฟรีตลอด</b><ul>${FREE.map(x=>`<li>${x}</li>`).join('')}</ul></div>
      <div class="card" style="margin:0;border-color:var(--acc)"><b>ปลดล็อกเพิ่ม</b><ul>${PRO.map(([a,b])=>`<li>${a}<small>${b}</small></li>`).join('')}</ul></div></div>
    ${S.unlocked?'':`<div class="tvPrice">${PRICE} <small>บาท จ่ายครั้งเดียว ใช้ได้ตลอด ไม่มีรายเดือน</small></div>
    <button class="pri" type="button" data-tv="buy" style="width:100%;margin-top:10px">ปลดล็อก ${PRICE} บาท (จำลอง)</button>
    <div class="tvCode"><input id="tvCodeIn" placeholder="มีโค้ดแล้ว? ใส่ตรงนี้" aria-label="โค้ดปลดล็อก" autocomplete="off"><button type="button" data-tv="code">ใช้โค้ด</button></div>
    <p class="mute" id="tvMsg" style="margin:6px 0 0;font-size:13px">โค้ดทดสอบ: ${DEMO_CODE}</p>`}
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button type="button" data-tv="close">${locked()&&!S.unlocked?'ใช้ต่อแบบฟรี':'ปิด'}</button></div>
    <details class="tvDev"><summary class="mute">เครื่องมือทดสอบ (เฉพาะต้นแบบ)</summary>
      <p class="mute" style="margin:6px 0 0">นับไว้ ${S.days.length} วัน: ${S.days.join(', ')||'ยังไม่มี'}</p>
      <button type="button" data-dev="1">+1 วันที่ใช้</button><button type="button" data-dev="5">ไปวันที่ 5 (เตือน)</button><button type="button" data-dev="8">ข้ามไปหมดทดลอง</button><button type="button" data-dev="lock">ยกเลิกการปลดล็อก</button><button type="button" data-dev="reset">เริ่มทดลองใหม่</button>
    </details></div>`;
  document.body.appendChild(wrap);wrap.querySelector('[data-tv="close"]').focus()}
function close(){wrap?.remove();wrap=null}
// fake past days so the trial can be tested without waiting a week
function pastDays(n){const out=[];for(let k=n;k>=1;k--){const d=new Date();d.setDate(d.getDate()-k);out.push(day(d.getTime()))}return out}
function unlock(){const was=locked();S.unlocked=true;save();paint();close();window.rkToast?.('ปลดล็อกแล้ว (จำลอง) ใช้ได้ทุกฟีเจอร์','trophy');if(was)setTimeout(()=>location.reload(),1500)}

document.addEventListener('click',e=>{
  const t=e.target.closest('[data-tv],[data-dev]');
  if(t&&wrap&&t.closest('.tvWrap')){
    const a=t.dataset.tv,d=t.dataset.dev;
    if(a==='close')return close();
    if(a==='buy')return unlock();
    if(a==='code'){const v=$('tvCodeIn').value.trim().toUpperCase();if(v===DEMO_CODE)return unlock();$('tvMsg').innerHTML='<span class="bad">โค้ดไม่ถูกต้อง</span> (โค้ดทดสอบ: '+DEMO_CODE+')';return}
    if(d){if(d==='reset')S={days:[],unlocked:false,warned:''};else if(d==='lock')S.unlocked=false;else if(d==='1')S.days=pastDays(dayNo());
      else S.days=pastDays(+d-1);S.warned='';save();location.reload();return}
    return}
  if(t&&t.dataset.tv==='open'){e.preventDefault();return open()}
  if(e.target.closest('.tvWrap')&&!e.target.closest('.tvBox'))return close();
  if(e.target===chip||chip.contains(e.target))return open();
  if(!locked())return;
  // locked features: stop the click before the tab's own handler sees it
  const b=e.target.closest('#drill [data-set="f2l"],#drill [data-pool="learned"],#drill [data-pool="all"]');
  if(b){e.stopPropagation();e.preventDefault();return open(b.dataset.set?'หาคู่ F2L':'ฝึกจำเคสนอก 4LLL')}
  const sp=e.target.closest('#tOpts input[data-o="split"]');
  if(sp&&sp.checked){e.preventDefault();e.stopPropagation();setTimeout(()=>{sp.checked=false});open('จับเวลาแยกช่วง')}
},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&wrap){close();e.stopPropagation()}},true);

// count today on the first real use
function used(){removeEventListener('pointerdown',used,true);removeEventListener('keydown',used,true);
  const t=day();if(S.days.includes(t))return;const was=locked();S.days.push(t);S.days=S.days.slice(-60);save();paint();
  if(!S.unlocked&&!was&&dayNo()===DAYS-2&&S.warned!==t){S.warned=t;save();setTimeout(()=>open(),400)}}
addEventListener('pointerdown',used,true);addEventListener('keydown',used,true);
// the warning also shows on open if today was already counted earlier and not yet shown
if(!S.unlocked&&!locked()&&S.days.includes(day())&&dayNo()===DAYS-2&&S.warned!==day()){S.warned=day();save();setTimeout(()=>open(),600)}
paint();
}
}
