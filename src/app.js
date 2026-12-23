{
// ---------- tabs ----------
function showTab(t){document.querySelectorAll('nav .tab').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));
  document.querySelectorAll('main>section').forEach(s=>s.classList.toggle('on',s.id===t));
  if(t==='solve')P.resize();if(t==='notation')PN.resize();if(t==='algs')window.refResize?.();if(t==='timer')window.timerShown?.();if(t==='home')window.homeShown?.();if(t==='begin')window.beginShown?.();if(t==='drill')window.drillShown?.();
  if(location.hash.slice(1)!==t)history.replaceState(null,'','#'+t);}
document.querySelectorAll('nav .tab').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.t)));

document.querySelectorAll('[data-ic]').forEach(e=>e.innerHTML=ic(e.dataset.ic));
// ---------- look: theme / accent / prime style (saved) ----------
{const R=document.documentElement,ACC={mint:'#3ddc84',orange:'#ff6a2b',blue:'#3b82f6',green:'#16a34a',purple:'#8b5cf6',pink:'#ec4899'};
 const save=()=>safeStore('rk_ui',{theme:R.dataset.theme,acc:R.dataset.acc,prime:R.dataset.prime});
 const TH_={navy:'🌌 กรมท่า',dark:'🌙 มืด',light:'☀️ สว่าง'};
 const bar=()=>{document.querySelector('meta[name=theme-color]').content=getComputedStyle(document.body).backgroundColor}; // phone status bar follows the theme
 const th=()=>{bar();$('uiThemes').innerHTML=Object.entries(TH_).map(([k,l])=>`<button data-th="${k}" aria-pressed="${R.dataset.theme===k}">${l}</button>`).join('')};th();
 $('uiThemes').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;R.dataset.theme=b.dataset.th;if(R.dataset.theme==='navy')R.dataset.acc='mint';else if(R.dataset.acc==='mint')R.dataset.acc='orange';acc();th();save()});
 window.rkOpenSettings=()=>tog(true);const tog=o=>{$('uiOpts').hidden=!o;$('uiBtn').setAttribute('aria-expanded',o)};
 $('uiBtn').addEventListener('click',e=>{e.stopPropagation();tog($('uiOpts').hidden)});
 document.addEventListener('click',e=>{if(!$('uiOpts').hidden&&!e.target.closest('.uiwrap'))tog(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('uiOpts').hidden)tog(false)});
 const acc=()=>{$('uiAcc').innerHTML=Object.entries(ACC).map(([k,c])=>`<button class="sw" data-k="${k}" aria-pressed="${R.dataset.acc===k}" style="background:${c}" aria-label="สี ${k}"></button>`).join('')};acc();
 $('uiAcc').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;R.dataset.acc=b.dataset.k;acc();save()});
 // backup / restore everything the app keeps (keys starting with rk_)
 $('uiExport').addEventListener('click',()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('rk_')&&k!=='rk_lastbackup')o[k]=localStorage.getItem(k)}
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'rubikz',v:1,at:new Date().toISOString(),data:o},null,1)],{type:'application/json'}));
   const d=new Date();a.download=`rubikz-backup-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);safeStore('rk_lastbackup',Date.now());window.homeShown&&$('home').classList.contains('on')&&window.homeShown();
   $('uiDataMsg').textContent=`สำรองแล้ว ${Object.keys(o).length} รายการ (ไฟล์อยู่ในโฟลเดอร์ดาวน์โหลด)`});
 $('uiImport').addEventListener('click',()=>$('uiImportFile').click());
 let pending=null;
 const summ=d=>{const g=k=>{try{return JSON.parse(d[k]||'null')}catch(_){return null}};const t=g('rk_times'),l=g('rk_learned'),dy=g('rk_days');
   return `เวลา ${Array.isArray(t)?t.length:0} ครั้ง, สูตรที่จำได้ ${l?Object.values(l).filter(Boolean).length:0}, วันที่ฝึก ${Array.isArray(dy)?dy.length:0} วัน`};
 const cur=()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('rk_'))o[k]=localStorage.getItem(k)}return o};
 $('uiImportFile').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const j=JSON.parse(await f.text());if(j.app!=='rubikz'||!j.data)throw 0;pending=j;
   const when=j.at?new Date(j.at).toLocaleString('th-TH',{dateStyle:'medium',timeStyle:'short'}):'ไม่ทราบวันที่';
   $('uiDataMsg').innerHTML=`<div class="uiwarn"><b>ข้อมูลตอนนี้จะถูกแทนที่</b><br>ไฟล์ (${esc(when)}): ${summ(j.data)}<br>ในเครื่องตอนนี้: ${summ(cur())}<div class="row" style="gap:6px;margin-top:8px"><button class="pri" id="uiImpOk" type="button">ยืนยันนำเข้า</button><button id="uiImpNo" type="button">ยกเลิก</button></div></div>`}
   catch(_){pending=null;$('uiDataMsg').textContent='ไฟล์นี้ไม่ใช่ไฟล์สำรองของ Rubikz'}});
 $('uiDataMsg').addEventListener('click',e=>{
   if(e.target.closest('#uiImpNo')){pending=null;$('uiDataMsg').textContent='ยกเลิกแล้ว ข้อมูลเดิมยังอยู่ครบ';return}
   if(e.target.closest('#uiImpOk')&&pending){let n=0;for(const [k,v] of Object.entries(pending.data))if(k.startsWith('rk_')&&typeof v==='string'){localStorage.setItem(k,v);n++}
     safeStore('rk_lastbackup',Date.now());$('uiDataMsg').textContent=`นำเข้าแล้ว ${n} รายการ กำลังโหลดใหม่…`;setTimeout(()=>location.reload(),900)}});
 $('uiPrime').value=R.dataset.prime||'big';$('uiPrime').addEventListener('change',()=>{R.dataset.prime=$('uiPrime').value;save()});
 const cbBtn=()=>$('uiCbEasy').setAttribute('aria-pressed',CB.easy);cbBtn();
 $('uiCbEasy').addEventListener('click',()=>{setCB({easy:!CB.easy});cbBtn()});}

// ---------- scan / net editor ----------
// facelets: face letter per index (which center color it matches)
let facelets=safeLoad('rk_facelets')||SOLVED.slice();
scheme={...DEFAULT_SCHEME};safeStore('rk_scheme',scheme); // fixed standard colours (yellow top, green front, red left)
let brush='U';
const NETPOS={U:[0,3],L:[3,0],F:[3,3],R:[3,6],B:[3,9],D:[6,3]};
function renderNet(){
  const cells=new Array(9*12).fill(null);
  for(const f of FACES){const [r0,c0]=NETPOS[f];const base=FACES.indexOf(f)*9;
    for(let i=0;i<9;i++)cells[(r0+Math.floor(i/3))*12+c0+i%3]=base+i;}
  $('net').innerHTML=cells.map(i=>i===null?'<span></span>':`<b data-i="${i}" class="${i%9===4?'ctr':''}" style="background:${faceHex(facelets[i])}" title="${TH[FACES[Math.floor(i/9)]]}"></b>`).join('');
  $('pal').innerHTML=FACES.split('').map(f=>`<button data-f="${f}" aria-pressed="${f===brush}" style="background:${faceHex(f)}" aria-label="สี${colName(f)} (หน้า${TH[f]})"></button>`).join('');
}
$('net').addEventListener('click',e=>{const b=e.target.closest('b');if(!b)return;const i=+b.dataset.i;
  if(i%9===4)return; // centres are fixed: they define each face's colour
  facelets[i]=brush;
  safeStore('rk_facelets',facelets);renderNet();P.draw();});
$('pal').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;brush=b.dataset.f;renderNet()});
$('btnReset').addEventListener('click',()=>{facelets=SOLVED.slice();safeStore('rk_facelets',facelets);renderNet();$('scanMsg').innerHTML=''});

// face scanning order & how to hold
// scan faces by center color (standard scheme: yellow top, white bottom, green front)
const ORDER='FRBLUD';
function holdText(f){const up=f==='U'?'B':f==='D'?'F':'U';return `หน้าสี${colName(f)}: ให้สี${colName(up)}อยู่ด้านบนของภาพ`}
const scanned={};
function renderSteps(){
  $('faceSteps').innerHTML=ORDER.split('').map(f=>`<button data-f="${f}" class="${scanned[f]?'got':''}" title="${holdText(f)}"><span style="display:inline-block;width:14px;height:14px;border-radius:3px;vertical-align:-2px;border:1px solid #0006;background:${faceHex(f)}"></span> ${colName(f)}${scanned[f]?' ✓':''}</button>`).join('');
  const left=ORDER.split('').filter(f=>!scanned[f]);
  const sides=left.filter(f=>f!=='U'&&f!=='D'),tips=[];
  if(sides.length)tips.push(`หน้าข้าง: <b>${colName('U')}อยู่บน</b>`);if(left.includes('U'))tips.push(`หน้า${colName('U')}: <b>${colName('B')}อยู่บน</b>`);if(left.includes('D'))tips.push(`หน้า${colName('D')}: <b>${colName('F')}อยู่บน</b>`);
  $('faceInstr').innerHTML=left.length?`<span class="mute">เหลือ ${left.length} หน้า วิธีถือ:</span><br>${tips.join('<br>')}`:'ครบ 6 หน้าแล้ว';
}
$('faceSteps').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;delete scanned[b.dataset.f];renderSteps()});
// which face does a sampled center belong to (nearest standard color among candidates)
function faceFor(c,onlyNew){let best=null,bd=1e9;for(const f of FACES){if(onlyNew&&scanned[f])continue;const d=labD(c,STD[scheme[f]]);if(d<bd){bd=d;best=f}}return best}
$('btnPhoto').addEventListener('click',()=>$('fileIn').click());
const pc=$('photoCv'),pctx=pc.getContext('2d',{willReadFrequently:true});
let box={x:.15,y:.15,s:.7};
function showPhoto(src){const w=Math.min(900,src.width||src.videoWidth),h=w*(src.height||src.videoHeight)/(src.width||src.videoWidth);
  pc.width=w;pc.height=h;pctx.drawImage(src,0,0,w,h);$('photoWrap').hidden=false;$('photoCtl').hidden=false;
  const s=Math.min(w,h)*(+$('boxSize').value/100);box={x:(w-s)/2/w,y:(h-s)/2/h,s:s};placeBox();}
function placeBox(){const r=pc.clientWidth/pc.width;const b=$('box');b.style.left=box.x*pc.clientWidth+'px';b.style.top=box.y*pc.clientHeight+'px';b.style.width=b.style.height=box.s*r+'px'}
$('boxSize').addEventListener('input',()=>{const s=Math.min(pc.width,pc.height)*(+$('boxSize').value/100);const cx=box.x*pc.width+box.s/2,cy=box.y*pc.height+box.s/2;box.s=s;box.x=(cx-s/2)/pc.width;box.y=(cy-s/2)/pc.height;placeBox()});
{let d=null;const b=$('box');
  b.addEventListener('pointerdown',e=>{d=[e.clientX,e.clientY,box.x,box.y];b.setPointerCapture(e.pointerId)});
  b.addEventListener('pointermove',e=>{if(!d)return;box.x=d[2]+(e.clientX-d[0])/pc.clientWidth;box.y=d[3]+(e.clientY-d[1])/pc.clientHeight;placeBox()});
  b.addEventListener('pointerup',()=>d=null);new ResizeObserver(placeBox).observe(pc);}
$('fileIn').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const img=new Image();img.onload=()=>{showPhoto(img);URL.revokeObjectURL(img.src)};img.src=URL.createObjectURL(f);e.target.value=''});
// live camera (works when the page is opened directly in a browser; blocked inside some embedded viewers)
let stream=null;const vid=$('vid');
const live={hist:[],t:0,auto:true,mirror:true,miss:0};
const camSay=t=>{if($('camMsg').textContent!==t)$('camMsg').textContent=t};
function stopLive(msg){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}$('btnSnap').hidden=true;$('btnLive').textContent='เปิดกล้องสด';pc.style.transform='';document.querySelectorAll('#box i').forEach(i=>i.style.background='');if(msg)$('camMsg').textContent=msg}
function liveTick(){
  const s=sample();const cls=s.map(nearestStd);
  const cells=document.querySelectorAll('#box i');
  cells.forEach((el,d)=>{const r=Math.floor(d/3),c=d%3;const raw=live.mirror?r*3+(2-c):d;const col=hex(dispRGB(cls[raw]));
    el.style.background=`radial-gradient(circle,${col} 0 26%,rgba(0,0,0,.55) 27% 31%,transparent 32%)`});
  // stable = in the last 5 readings (~0.4 s) every cell agrees at least 4 times (one flickery frame is OK)
  live.hist.push(cls);if(live.hist.length>5)live.hist.shift();
  const stable=live.hist.length>=5&&cls.every((c,i)=>live.hist.filter(h=>h[i]===c).length>=4);
  // only say "can't see the cube" after ~0.5 s of not seeing it, so the message doesn't flicker
  if(!s.ok){live.hist.pop();live.miss++;if(live.miss>=2)live.hist=[];cells.forEach(el=>el.style.background='');if(live.miss>=6)camSay('ยังไม่เห็นหน้าลูกบาศก์ เลื่อนให้ช่องสีพอดีกับตาราง 3×3');return}
  live.miss=0;
  const f=faceFor(s[4],true);const seen=faceFor(s[4],false);
  if(live.auto&&stable&&f&&f===seen){capture(s,f);live.hist=[];
    pc.animate&&pc.animate([{filter:'brightness(2)'},{filter:'none'}],{duration:300});}
  else if(stable&&scanned[seen])camSay(`✓ หน้าสี${colName(seen)}บันทึกแล้ว หมุนไปโชว์หน้าอื่นได้เลย`);
  else if(!scanned[seen])camSay('ถือนิ่ง ๆ แป๊บเดียว แอปจะจับภาพเอง (จุดสีบนกรอบคือสีที่อ่านได้)');
}
$('btnLive').addEventListener('click',async()=>{
  if(stream)return stopLive('ปิดกล้องแล้ว');
  try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1280}}});vid.srcObject=stream;await vid.play();
    const fm=stream.getVideoTracks()[0].getSettings().facingMode;live.mirror=fm!=='environment';pc.style.transform=live.mirror?'scaleX(-1)':'';
    try{const tr=stream.getVideoTracks()[0];if(tr.getCapabilities?.().focusMode?.includes('continuous'))tr.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{})}catch(e){}
    $('btnSnap').hidden=false;$('btnLive').textContent='ปิดกล้อง';live.hist=[];
    const loop=now=>{if(!stream)return;showPhoto(vid);if(now-live.t>80){live.t=now;liveTick()}requestAnimationFrame(loop)};requestAnimationFrame(loop);
  }catch(err){$('camMsg').textContent='เปิดกล้องไม่ได้ ('+(err.name||'error')+') ลองกดอนุญาตกล้องในเบราว์เซอร์ หรือใช้ปุ่ม "ถ่ายรูป / เลือกรูป" แทน'}
});
$('btnSnap').addEventListener('click',()=>{live.auto=!live.auto;$('btnSnap').textContent=live.auto?'จับอัตโนมัติ: เปิด':'จับอัตโนมัติ: ปิด'});
// sample each cell from 5 small patches (centre + 4 corners) and keep the most typical one:
// ignores the logo on the centre sticker and small glare spots. Also checks that the box really
// looks like a cube face (stickers separated by dark plastic) so it doesn't auto-capture walls/screens.
function patchMean(x,y,w){
  const d=pctx.getImageData(Math.max(0,x|0),Math.max(0,y|0),Math.max(1,w|0),Math.max(1,w|0)).data;const px=[];
  for(let i=0;i<d.length;i+=4)px.push([d[i],d[i+1],d[i+2]]);
  px.sort((a,b)=>(a[0]+a[1]+a[2])-(b[0]+b[1]+b[2]));const mid=px.slice(px.length*.2|0,(px.length*.8|0)||1);
  return [0,1,2].map(k=>mid.reduce((s,p)=>s+p[k],0)/mid.length);
}
const lum=c=>.299*c[0]+.587*c[1]+.114*c[2];
function sample(){
  const cs=box.s/3,X=box.x*pc.width,Y=box.y*pc.height,out=[],w=Math.max(2,cs*.16);let uniform=0;
  for(let r=0;r<3;r++)for(let c=0;c<3;c++){
    // centre sticker has a logo: sample right next to its corners instead
    const pts=r===1&&c===1?[[.17,.17],[.83,.17],[.17,.83],[.83,.83],[.5,.13]]:[[.5,.5],[.27,.27],[.73,.27],[.27,.73],[.73,.73]];
    const pw=r===1&&c===1?w*.6:w;const ps=pts.map(([u,v])=>patchMean(X+(c+u)*cs-pw/2,Y+(r+v)*cs-pw/2,pw));
    // glare washes colours out to white: if at least 2 patches are clearly coloured, trust only those
    const chroma=p=>{const lb=rgb2lab(p);return Math.hypot(lb[1],lb[2])};
    const col=ps.filter(p=>chroma(p)>30);const cand=col.length>=2?col:ps;
    let bi=0,bs=1e9;cand.forEach((p,i)=>{const t=cand.reduce((s,q)=>s+labD(p,q),0);if(t<bs){bs=t;bi=i}});
    const near=ps.filter(q=>labD(q,cand[bi])<20).length;if(near>=3||col.length>=3)uniform++;
    out.push(cand[bi]);}
  // dark gaps between stickers: look across each inner grid line, take the darkest bit
  let gaps=0;const gw=Math.max(2,cs*.07);
  for(let k=1;k<3;k++)for(let j=0;j<3;j++){
    for(const vert of[true,false]){
      let m=1e9;for(let t=-.15;t<=.151;t+=.05){
        const x=vert?X+(k+t)*cs:X+(j+.5)*cs,y=vert?Y+(j+.5)*cs:Y+(k+t)*cs;m=Math.min(m,lum(patchMean(x-gw/2,y-gw/2,gw)))}
      const a=vert?out[j*3+k-1]:out[(k-1)*3+j],b=vert?out[j*3+k]:out[k*3+j];
      if(m<.6*Math.min(lum(a),lum(b))&&m<110)gaps++;}}
  const bright=out.filter(c=>lum(c)>45).length;
  // stickerless cubes have no dark plastic between tiles, so the gap test fails. Accept the face anyway when
  // every cell is one flat, clearly cube-like colour: saturated, or bright and neutral (white). Grey mats,
  // keyboards, hands and half-framed cubes fail this. All-white (a wall, paper) is not auto-accepted.
  const kind=c=>{const l=rgb2lab(c),ch=Math.hypot(l[1],l[2]);return ch>=35?'c':(l[0]>=65&&ch<=22?'w':null)};
  const kinds=out.map(kind);const cubeLike=kinds.filter(Boolean).length;
  const stickerless=uniform===9&&cubeLike===9&&kinds.some(k=>k==='c');
  out.ok=bright===9&&((uniform>=6&&gaps>=9)||stickerless);out.why={uniform,gaps,bright,cubeLike,stickerless};
  return out;
}
window.__scan={get box(){return box},set box(v){box=v;placeBox()},sample,get scanned(){return scanned},get facelets(){return facelets}};
function capture(smp,f){
  f=f||faceFor(smp[4],false);scanned[f]=smp;
  classify();renderSteps();
  const left=ORDER.split('').filter(g=>!scanned[g]);
  if(!stream){$('photoWrap').hidden=true;$('photoCtl').hidden=true;}
  if(!left.length){const fx=autoOrient(facelets);if(fx&&fx.st.join('')!==facelets.join('')){facelets=fx.st;safeStore('rk_facelets',facelets);renderNet()}stopLive();$('photoWrap').hidden=true;$('photoCtl').hidden=true;$('camMsg').textContent='ครบ 6 หน้าแล้ว! ตรวจสีในผังแล้วกด "แก้เลย"'}
  else $('camMsg').textContent=`บันทึกหน้าสี${colName(f)}แล้ว`;
}
$('btnUse').addEventListener('click',()=>capture(sample()));
renderSteps();
function hungarian(a){ // square min-cost assignment, returns col index per row
  const n=a.length,INF=1e18,u=new Array(n+1).fill(0),v=new Array(n+1).fill(0),p=new Array(n+1).fill(0),way=new Array(n+1).fill(0);
  for(let i=1;i<=n;i++){p[0]=i;let j0=0;const minv=new Array(n+1).fill(INF),used=new Array(n+1).fill(false);
    do{used[j0]=true;const i0=p[j0];let delta=INF,j1=0;
      for(let j=1;j<=n;j++)if(!used[j]){const cur=a[i0-1][j-1]-u[i0]-v[j];if(cur<minv[j]){minv[j]=cur;way[j]=j0}if(minv[j]<delta){delta=minv[j];j1=j}}
      for(let j=0;j<=n;j++){if(used[j]){u[p[j]]+=delta;v[j]-=delta}else minv[j]-=delta}
      j0=j1}while(p[j0]!==0);
    do{const j1=way[j0];p[j0]=p[j1];j0=j1}while(j0)}
  const r=new Array(n);for(let j=1;j<=n;j++)r[p[j]-1]=j-1;return r;
}
function classify(){
  const fs=Object.keys(scanned);if(!fs.length)return;
  // fix duplicate scheme names if any (keep display distinct)
  const centers={};for(const f of fs)centers[f]=scanned[f][4];
  // white balance from the white centre (lighting is often warm/cool), then compare mostly by colour, less by brightness
  // white reference = median of the stickers that look most like white
  const all=[];for(const f of fs)for(let i=0;i<9;i++)all.push(scanned[f][i]);
  const whiteish=all.filter(c=>nearestStd(c)==='white');
  const med=k=>{const v=whiteish.map(c=>c[k]).sort((a,b)=>a-b);return v[v.length>>1]};
  const wbC=whiteish.length>=4?[0,1,2].map(med):null;
  const wb=c=>wbC?c.map((v,k)=>v*225/Math.max(40,wbC[k])):c;
  const feat=c=>{const l=rgb2lab(wb(c));return [l[0]*.8,l[1]*1.4,l[2]*1.6]};
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  const cf={};for(const g of fs)cf[g]=feat(centers[g]);
  const full=fs.length===6;const got={};
  const cells=[];for(const f of fs)for(let i=0;i<9;i++)if(i!==4)cells.push([f,i,feat(scanned[f][i])]);
  if(full){
    // optimal assignment with exactly 8 non-centre stickers per colour (glare can wash a sticker out;
    // this lets the other 53 stickers decide what it must be)
    const cols=[];for(const g of fs)for(let k=0;k<8;k++)cols.push(g);
    const cost=cells.map(c=>cols.map(g=>dist(c[2],cf[g])));
    const asg=hungarian(cost);cells.forEach((c,r)=>got[c[0]+c[1]]=cols[asg[r]]);
  }else cells.forEach(c=>{let bg=null,bd=1e9;for(const g of fs){const d=dist(c[2],cf[g]);if(d<bd){bd=d;bg=g}}got[c[0]+c[1]]=bg});
  for(const f of fs){const base=FACES.indexOf(f)*9;for(let i=0;i<9;i++)facelets[base+i]=i===4?f:got[f+i]}
  safeStore('rk_facelets',facelets);safeStore('rk_scheme',scheme);renderNet();
  $('scanMsg').innerHTML=full?'<p class="hint">สแกนครบ 6 หน้าแล้ว ตรวจสีกับลูกจริงอีกรอบ แล้วกด "แก้เลย"</p>':'';
}

// ---------- validation ----------
// cubejs quietly keeps the home piece where the colours match no real piece, so read the cube back and compare
const realPieces=(c,st)=>c.asString()===st.join('');
function validate(st){
  const cnt={};for(const c of st)cnt[c]=(cnt[c]||0)+1;
  for(const f of FACES)if(cnt[f]!==9)return `สี${colName(f)}มี ${cnt[f]||0} ช่อง (ต้องมี 9) ลองแตะแก้ช่องที่ผิด`;
  try{const c=Cube.fromString(st.join(''));
    // check pieces: compare permutation/orientation sanity
    const ok=c.cp.slice().sort().join()==='0,1,2,3,4,5,6,7'&&c.ep.slice().sort((a,b)=>a-b).join()==='0,1,2,3,4,5,6,7,8,9,10,11';
    if(!ok||!realPieces(c,st)||c.cp.includes(undefined)||c.ep.includes(undefined)||c.co.includes(undefined)||c.eo.includes(undefined))return 'มีชิ้นที่สีไม่ถูกต้อง (ชิ้นแบบนี้ไม่มีอยู่จริง) ตรวจหน้าที่สแกนอีกครั้ง';
    if(c.co.reduce((a,b)=>a+b,0)%3)return 'มุมบิดอยู่ 1 ชิ้น (ลูกนี้แก้ไม่ได้ หรือสแกนสีมุมผิด)';
    if(c.eo.reduce((a,b)=>a+b,0)%2)return 'ขอบกลับด้านอยู่ 1 ชิ้น (ลูกนี้แก้ไม่ได้ หรือสแกนสีขอบผิด)';
    const par=a=>{let p=0;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(a[i]>a[j])p^=1;return p};
    if(par(c.cp)!==par(c.ep))return 'มีสองชิ้นสลับกันอยู่ (ลูกนี้แก้ไม่ได้ หรือสแกนผิด)';
  }catch(e){return 'อ่านลูกบาศก์ไม่ได้ ตรวจสีอีกครั้ง'}
  return null;
}

// the colours are right but the cube can't be solved: a piece was twisted or put back wrong. Say how to mend it.
function repairHelp(st){
  try{const c=Cube.fromString(st.join(''));if(!realPieces(c,st)||new Set(c.cp).size!==8||new Set(c.ep).size!==12)return '';
    const sum=a=>a.reduce((x,y)=>x+y,0),odd=a=>{let p=0;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(a[i]>a[j])p^=1;return p},out=[];
    const tw=sum(c.co)%3;if(tw)out.push(`<b>มุมบิดอยู่กับที่</b> จับมุมไหนก็ได้ 1 มุม บิดเฉพาะมุมนั้น<b>${tw===1?'ทวนเข็ม':'ตามเข็ม'}</b> 1 ใน 3 รอบ (มองจากปลายมุมเข้าหาลูก) ถ้ารู้ว่ามุมไหนผิดอยู่ ให้บิดมุมนั้น`);
    if(sum(c.eo)%2)out.push('<b>ขอบกลับด้าน</b> หมุนชั้นบนไปครึ่งทาง (45 องศา) งัดขอบชั้นบนออก 1 ชิ้น แล้วใส่คืนที่เดิมแบบสลับด้าน');
    if(odd(c.cp)!==odd(c.ep))out.push('<b>มี 2 ชิ้นสลับที่กัน</b> หมุนชั้นบนไปครึ่งทาง งัดขอบชั้นบนออก 2 ชิ้น แล้วใส่สลับที่กัน');
    return out.length?`<details class="mend"><summary>สีตรงกับลูกจริงทุกช่องแล้ว แต่ยังไม่ได้?</summary><p>แปลว่าลูกเคยถูกบิดมุมหรือประกอบผิด ไม่ใช่คุณทำผิด ซ่อมแบบนี้</p><ul>${out.map(x=>`<li>${x}</li>`).join('')}</ul><p>ซ่อมแล้วสแกนใหม่อีกรอบ</p></details>`:'';
  }catch(e){return ''}}
// ---------- fix faces scanned in the wrong orientation ----------
// try every rotation of every face (and a mirrored camera) until the cube is a real, solvable one
const rotFace=(a,k)=>{for(let t=0;t<k;t++)a=[a[6],a[3],a[0],a[7],a[4],a[1],a[8],a[5],a[2]];return a};
const mirFace=a=>[a[2],a[1],a[0],a[5],a[4],a[3],a[8],a[7],a[6]];
function autoOrient(st){
  if(!validate(st))return {st,rot:[0,0,0,0,0,0],mirror:false};
  const cnt={};for(const c of st)cnt[c]=(cnt[c]||0)+1;if(FACES.split('').some(f=>cnt[f]!==9))return null;
  const combos=[];for(let n=0;n<4096;n++){const r=[0,1,2,3,4,5].map(i=>(n>>(2*i))&3);combos.push([r.reduce((a,k)=>a+(k===3?1:k),0),r])}
  combos.sort((a,b)=>a[0]-b[0]);
  for(const mirror of [false,true])for(const [,r] of combos){
    const out=[];for(let f=0;f<6;f++){let a=st.slice(f*9,f*9+9);if(mirror)a=mirFace(a);out.push(...rotFace(a,r[f]))}
    if(!validate(out))return {st:out,rot:r,mirror};}
  return null;
}
window.__autoOrient=autoOrient;
// ---------- Kociemba worker ----------
let worker=null,workerReady=false,pendingFast=null;
// shortest solution for any cube, asked for by other parts of the app (null when the browser can't run the worker)
const asks=new Map(),early=[];let askN=0;
window.rkShortest=st=>new Promise(res=>{if(!worker)return res(null);const m={id:'q'+(++askN),s:st.join('')};asks.set(m.id,res);workerReady?worker.postMessage(m):early.push(m)});
try{
  const src=document.getElementById('lib-cube').textContent+'\n'+document.getElementById('lib-solve').textContent+
   `\nCube.initSolver();postMessage({ready:true});onmessage=e=>{try{const c=Cube.fromString(e.data.s);postMessage({id:e.data.id,sol:c.solve()})}catch(err){postMessage({id:e.data.id,err:String(err)})}};`;
  worker=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));
  worker.onmessage=e=>{if(e.data.ready){workerReady=true;if(pendingFast)worker.postMessage(pendingFast);early.splice(0).forEach(m=>worker.postMessage(m));return}
    if(asks.has(e.data.id)){asks.get(e.data.id)(e.data.err?null:e.data.sol);asks.delete(e.data.id);return}
    if(e.data.id===job.id)onFast(e.data)};
}catch(e){worker=null}

// ---------- solve view ----------
const P=new Player($('cv')),PN=new Player($('cvN'));
window.addEventListener('rk-colours',()=>{renderNet();renderSteps();if(typeof job!=='undefined'&&job&&$('stages').innerHTML)try{renderStages()}catch(_){}
  const t=document.querySelector('main>section.on')?.id;if(t==='home')window.homeShown?.();if(t==='timer')window.rkTimerRecolour?.();if(t==='drill')window.rkDrillRecolour?.()});
let job={id:0,start:SOLVED.slice(),cfop:null,fast:null,mode:'cfop',moves:[],marks:[],i:0,custom:null};
function seqFor(){
  if(job.mode==='custom')return job.custom.stages;
  if(job.mode==='fast')return job.fast?[{kind:'fast',moves:job.fast}]:[];
  return job.cfop||[];
}
function buildSeq(){
  const st=seqFor();job.moves=[];job.marks=[];
  st.forEach((s,k)=>{tokens(s.moves).forEach(t=>{job.moves.push(t);job.marks.push(k)})});
  job.i=0;job.atStart=false;lastStage=-1;P.set(job.start);renderStages();updateCur();
}
const stateAt=i=>{let s=job.start;for(let k=0;k<i;k++)s=applyMove(s,job.moves[k]);return s};
function stageTitle(s,k){
  if(s.kind==='cross')return ['กากบาท (Cross)',`ทำกากบาทสี${colName('D')}ที่ด้านล่าง ให้ขอบตรงกับสีจุดกลางของแต่ละด้าน`];
  if(s.kind==='f2l')return [`F2L คู่ที่ ${job.cfop.slice(0,k+1).filter(x=>x.kind==='f2l').length}`,`จับคู่มุม ${colName('D')}-${colName(s.a)}-${colName(s.b)} กับขอบ ${colName(s.a)}-${colName(s.b)} แล้วใส่ลงช่องระหว่างหน้าสี${colName(s.a)}กับสี${colName(s.b)}${s.moves?'':' (เข้าที่อยู่แล้ว)'}`];
  if(s.kind==='oll')return [s.skip?'OLL: ข้าม!':`OLL #${s.n} (${s.name})`,s.skip?'หน้าบนเป็นสีเดียวกันแล้ว โชคดี':`${s.pre?`หมุน ${s.pre} (หน้าสี${colName('U')}) ก่อนให้เคสตรงกับภาพ แล้วใช้สูตร `:'ใช้สูตร '}${s.alg}`];
  if(s.kind==='pll')return [s.skip?'PLL: ข้าม!':`PLL ${s.n}-perm`,s.skip?(s.post?`แค่หมุน ${s.post} ก็เสร็จ`:'เสร็จแล้ว!'):`${s.pre?`หมุน ${s.pre} (หน้าสี${colName('U')}) ก่อน แล้ว`:''}ใช้สูตร ${s.alg}${s.post?` แล้วหมุน ${s.post} ปิดท้าย`:''}`];
  if(s.kind==='fast')return ['ทางลัดที่สั้นที่สุด (Kociemba)','คอมพิวเตอร์หาท่าที่สั้นที่สุดราว 20 ท่า เหมาะดูเล่นหรือแก้ไว ๆ แต่คนจำไม่ได้ เพราะไม่ได้เป็นขั้นตอนแบบที่คนคิด'];
  return [s.title||'',s.desc||''];
}
// which stage holds move index i (the focus = last played move, or the upcoming one at the start)
const focusIdx=()=>job.atStart?job.i:Math.max(0,job.i-1);
function cxSummary(cx){
  const save=cx.oneByOne-cx.total;
  return `<div class="cxsum"><p class="cxone">ใช้ <b class="big">${cx.total} ท่า</b>${save>0?` ประหยัดไป ${save} ท่า เทียบกับใส่ทีละชิ้น (${cx.oneByOne} ท่า)`:''}</p><details><summary>ดูว่าคิดยังไง</summary>
    <ul>${cx.where.map(([X,w])=>`<li><b>ขาว-${colName(X)}</b>: ${w}</li>`).join('')}</ul>
    ${save>0?`<p>ทีละชิ้น: ${cx.greedy.filter(([X,d])=>d>0).map(([X,d])=>`ขาว-${colName(X)} ${d}`).join(' → ')} ท่า</p>`:''}
    ${cx.tech.length?`<p>เทคนิค:</p><ul>${cx.tech.map(t=>`<li>${t}</li>`).join('')}</ul>`:''}</details></div>`;
}
function renderStages(){
  const st=seqFor();let idx=0;const fk=job.marks[focusIdx()];
  $('stages').innerHTML=st.map((s,k)=>{
    const [t,d]=stageTitle(s,k);const tk=tokens(s.moves);const start=idx;idx+=tk.length;
    const doneS=job.i>=start+tk.length&&tk.length&&k!==fk;
    if(k!==fk)return `<div class="stage mini" data-s="${start}"><h4>${doneS?'✓ ':''}<span class="tag">${tk.length} ท่า</span>${t}</h4></div>`;
    const pic=(s.kind==='oll'||s.kind==='pll'||(s.kind==='case'&&s.ll))?`<div style="width:110px;float:right;margin-left:8px">${svgLL(applyAlg(stateAt(start),s.pre||''),s.kind==='oll'||s.ll==='oll'?'oll':'pll')}</div>`:'';
    const ref=(s.kind==='oll'&&!s.skip)?['oll','o'+s.n]:(s.kind==='pll'&&!s.skip)?['pll','p'+s.n]:null;
    const cx=s.kind==='cross'&&tk.length?(s._cx||(s._cx=CX.analyze(stateAt(start),tk))):null;
    if(!s._why&&tk.length){try{
      if(cx)s._why=cx.notes;
      else if(s.kind==='f2l'){const r=FX.f2l(stateAt(start),tk,s.a,s.b);s._why=r.notes;s._where=r.where}
      else if(s.kind==='oll'||s.kind==='pll'){const w=FX.ll(s);s._why=w.length===tk.length?w:tk.map((m,j)=>`${s.kind.toUpperCase()} ท่าที่ ${j+1}/${tk.length}`)}
    }catch(e){s._why=null}}
    const f2w=s.kind==='f2l'&&s._where?`<div class="cxsum"><b>ตอนนี้:</b> <br>${s._where.join('<br>')}</div>`:'';
    return `<div class="stage on">${pic}<h4><span class="tag">${tk.length} ท่า</span>${t}</h4><p class="mute">${d}</p>${ref?`<button class="openref" data-set="${ref[0]}" data-id="${ref[1]}" style="min-height:36px;padding:4px 12px;font-size:14px;margin:4px 0 12px;display:block">เปิดเคสนี้ในหน้าสูตร →</button>`:''}
      ${cx?cxSummary(cx):''}${f2w}
      <div class="moves">${tk.map((m,j)=>`<span data-i="${start+j}" style="${chipStyle(m)}">${mv(m)}</span>`).join('')}</div>
      ${tk.length?`<details class="gloss"><summary>ความหมายตัวย่อในขั้นนี้</summary><ul>${glossary(tk)}</ul></details>`:''}</div>`}).join('')||'<p class="mute">กำลังคำนวณ…</p>';
  $('moveCount').textContent=job.moves.length?`รวม ${job.moves.length} ท่า`:'';
  markChips();
}
function markChips(){document.querySelectorAll('#stages .moves>span').forEach(s=>{const i=+s.dataset.i;s.className=i<job.i-1?'done':i===job.i-1?'cur':''})}
let lastStage=-1;
function updateCur(){
  if(!job.moves.length){$('curMove').textContent='–';$('stepInfo').textContent='';return}
  const fk=job.marks[focusIdx()];if(fk!==lastStage){lastStage=fk;renderStages()}else markChips();
  const n=job.moves.length;
  $('pBack').disabled=job.i===0;$('pAgain').disabled=job.i===0;$('pNext').disabled=job.i>=n;
  $('pNext').textContent=job.i===0?'เริ่มท่าแรก ▶':job.i>=n?'เสร็จแล้ว':'ท่าถัดไป ▶';
  const up=job.moves[job.i];
  $('upNext').innerHTML=up?`ท่าต่อไป: <b class="chip" style="${chipStyle(up)}">${mv(up)}</b> ${explain(up).t}`:'';
  if(job.i===0||job.atStart){$('curWhy').hidden=true;$('curMove').textContent='พร้อม';$('curMove').classList.remove('big');$('curMove').style.cssText='font-size:32px';$('curTitle').textContent=job.i?'กด "ท่าถัดไป" เพื่อเริ่มขั้นนี้':'ถือลูกให้ตรงกับภาพ แล้วกด "เริ่มท่าแรก"';$('curDesc').textContent='ลูกบนจอจะหมุนให้ดูช้า ๆ ทีละท่า ทำตามบนลูกจริงไปพร้อมกัน';$('stepInfo').textContent=job.i?`เริ่มขั้นนี้ที่ท่าที่ ${job.i+1} จาก ${n}`:`ทั้งหมด ${n} ท่า`;return}
  const m=job.moves[job.i-1];const e=explain(m);
  $('stepInfo').textContent=`ท่าที่ ${job.i} จาก ${n}`;
  $('curMove').innerHTML=mv(m);$('curMove').style.cssText=chipStyle(m);$('curMove').classList.add('big');$('curMove').classList.remove('pop');void $('curMove').offsetWidth;$('curMove').classList.add('pop');
  $('curTitle').textContent=e.t;$('curMove').title=spell(m);$('curDesc').textContent=e.d.replace(/^ตามเข็ม\/ทวนเข็ม ให้นับตอนมองหน้าสี\S+ตรง ๆ /,'').replace(/^\((.*)\)$/,'$1')+(job.i>=n?' ✓ เสร็จแล้ว! ทุกหน้าเป็นสีเดียวกัน':'');if(job.i>=n)window.rkPracticed?.();
  {const sts=seqFor();const k=job.marks[job.i-1];const s0=sts[k];let why='';
   if(s0&&s0._why){const first=job.marks.indexOf(k);why=s0._why[job.i-1-first]||''}
   $('curWhy').hidden=!why;$('curWhy').innerHTML=why?ic('bulb')+' '+esc(why):''}
}
let busy=false,playing=false;
const dur=()=>2100-+$('speed').value;
let queued=0;
async function next(fromUser){if(job.i>=job.moves.length)return false;if(busy){if(fromUser)queued=Math.min(queued+1,20);return false}busy=true;job.atStart=false;job.i++;updateCur();await P.play(job.moves[job.i-1],queued?dur()*.5:dur());busy=false;if(queued){queued--;next()}return true}
async function again(){if(busy||job.i<=0)return;busy=true;P.set(stateAt(job.i-1));await new Promise(r=>setTimeout(r,350));await P.play(job.moves[job.i-1],dur());busy=false}
async function back(){if(busy||job.i<=0)return;busy=true;job.atStart=false;const m=job.moves[job.i-1];job.i--;updateCur();await P.play(invertAlg(m),dur()*.7);busy=false}
async function jump(i,atStart){stopPlay();queued=0;while(busy)await new Promise(r=>setTimeout(r,30));job.i=i;job.atStart=!!atStart&&i>0;P.set(stateAt(i));updateCur()}
async function playLoop(){playing=true;$('pPlay').textContent='⏸ หยุด';while(playing&&await next()){await new Promise(r=>setTimeout(r,dur()*.6))}stopPlay()}
function stopPlay(){playing=false;$('pPlay').textContent='เล่นอัตโนมัติ'}
$('pNext').addEventListener('click',()=>{stopPlay();next(true)});$('pBack').addEventListener('click',()=>{stopPlay();back()});
$('pAgain').addEventListener('click',()=>{stopPlay();again()});$('pStart').addEventListener('click',()=>jump(0));
$('pPlay').addEventListener('click',()=>playing?stopPlay():playLoop());$('pView').addEventListener('click',()=>P.resetView());
// keyboard: Space or → = next move, ← or Ctrl = previous move (only on the solve tab, not while typing)
addEventListener('keydown',e=>{
  if(!$('solve').classList.contains('on')||e.repeat)return;
  if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))return;
  const d=stepKey(e);if(!d||!job.moves.length)return;e.preventDefault();stopPlay();
  if(d>0){document.activeElement?.blur?.();next(true)}else back();
});
// a slider that keeps the focus would swallow the shortcut keys after a drag
for(const id of ['speed','r_speed'])$(id).addEventListener('pointerup',e=>e.currentTarget.blur());
$('sGoScan').addEventListener('click',()=>showTab('scan'));$('sGoRandom').addEventListener('click',()=>$('btnScramble').click());
$('stages').addEventListener('click',e=>{const o=e.target.closest('.openref');if(o){stopPlay();showTab('algs');window.refShow(o.dataset.set,o.dataset.id);return}const s=e.target.closest('span[data-i]');if(s)return jump(+s.dataset.i+1);const g=e.target.closest('.stage.mini');if(g)jump(+g.dataset.s,true)});
function setMode(m){job.mode=m;$('mCfop').setAttribute('aria-selected',m==='cfop');$('mFast').setAttribute('aria-selected',m==='fast');stopPlay();buildSeq();}
$('mCfop').addEventListener('click',()=>{if(job.cfop)setMode('cfop')});
$('mFast').addEventListener('click',()=>{if(job.cfop)setMode('fast');if(!job.fast)$('stages').innerHTML=workerReady?'<p class="mute">กำลังคำนวณ…</p>':'<p class="mute">กำลังเตรียมตัวคำนวณทางลัด (ครั้งแรกใช้เวลาไม่กี่วินาที)…</p>'});
function onFast(d){if(d.err){job.fast='';return}job.fast=d.sol;if(job.mode==='fast')buildSeq()}
function startSolve(st,label){
  if(window.rkBeginSolve?.(st,label))return; // beginner mode teaches this cube step by step instead
  P.maskFn=null;stopPlay();job={...job,id:job.id+1,start:st.slice(),cfop:null,fast:null,mode:'cfop',custom:null};
  $('mCfop').hidden=$('mFast').hidden=false;
  try{job.cfop=CF.solve(st)}catch(e){$('scanMsg').innerHTML=`<p class="err">${e.message}</p>`;return}
  $('solve').classList.remove('empty');setMode('cfop');showTab('solve');window.rkCount?.(...label?['solve-random','ดูวิธีแก้โจทย์สุ่ม']:['solve-made','สแกน/ใส่ลูกแล้วได้วิธีแก้']);
  $('holdHint').innerHTML=`${label?label+'<br>':''}ถือ<b>${colName('D')}</b>ล่าง <b>${colName('F')}</b>หน้า แล้วหมุนตามทีละท่า`;
  const msg={id:job.id,s:st.join('')};if(worker){if(workerReady)worker.postMessage(msg);else pendingFast=msg}
}
$('btnSolve').addEventListener('click',()=>{let err=validate(facelets);
  if(err){const fx=autoOrient(facelets);
    if(fx){facelets=fx.st;safeStore('rk_facelets',facelets);renderNet();
      const ch=FACES.split('').filter((f,i)=>fx.rot[i]);
      $('scanMsg').innerHTML=`<p class="hint">แอปปรับทิศให้อัตโนมัติแล้ว${ch.length?`: หน้าสี${ch.map(colName).join(', ')}`:''}${fx.mirror?' (ภาพกล้องกลับซ้ายขวา)':''} ดูผังให้ตรงกับลูกจริงอีกครั้ง</p>`;err=null}
    else{$('scanMsg').innerHTML=`<p class="err">${err}<br>ลองหมุนทิศทุกแบบแล้วก็ยังไม่ได้ น่าจะมีสีที่อ่านผิด ลองเทียบผังกับลูกจริงแล้วแตะแก้</p>${repairHelp(facelets)}`;return}}
  if(facelets.join('')===SOLVED.join('')){$('scanMsg').innerHTML='<p class="hint">ลูกนี้แก้แล้ว ลองสแกนลูกที่ยังไม่เสร็จ หรือกด "สุ่มโจทย์ฝึก"</p>';return}
  startSolve(facelets);});
window.rkSolveScramble=scr=>{scheme={...DEFAULT_SCHEME};safeStore('rk_scheme',scheme);
  facelets=applyAlg(SOLVED,scr);safeStore('rk_facelets',facelets);renderNet();
  startSolve(facelets,`โจทย์จากหน้าจับเวลา: เริ่มจากลูกที่แก้แล้ว ถือสี${colName('U')}ไว้บน สี${colName('F')}ไว้หน้า แล้วหมุนตามนี้ <b>${scr}</b>`);};
$('btnScramble').addEventListener('click',()=>{
  const F6='URFDLB';let s=[],last='';
  while(s.length<20){const f=F6[Math.random()*6|0];if(f===last||('UD RL FB'.includes(last+f)&&last>f)&&0)continue;if(f===last)continue;last=f;s.push(f+['',"'",'2'][Math.random()*3|0])}
  const scr=s.join(' ');scheme={...DEFAULT_SCHEME};safeStore('rk_scheme',scheme);
  facelets=applyAlg(SOLVED,scr);safeStore('rk_facelets',facelets);renderNet();
  startSolve(facelets,`<b>โจทย์สุ่ม</b> (หมุนจากลูกที่แก้แล้ว): <span class="scr">${fmtAlg(scr)}</span>`);
});

// ---------- notation tab ----------
const NT=["R","R'","R2","L","L'","L2","U","U'","U2","D","D'","D2","F","F'","F2","B","B'","B2","M","M'","E","E'","S","S'","r","r'","l","u","f","x","x'","y","y'","z","z'"];
let ntSel='R';
function renderNT(){$('ntgrid').innerHTML=NT.map(m=>`<button data-m="${m}" class="${m===ntSel?'sel':''}">${mv(m)}</button>`).join('')}
async function demoNT(m){if(PN.anim)return;PN.set(SOLVED);await new Promise(r=>setTimeout(r,250));await PN.play(m,1200);}
$('ntgrid').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;ntSel=b.dataset.m;renderNT();const x=explain(ntSel);$('nTitle').innerHTML=`${mv(ntSel)}: ${x.t}`;$('nDesc').textContent=spell(ntSel)+' | '+x.d;$('quiz').innerHTML='';demoNT(ntSel)});
$('nAgain').addEventListener('click',()=>demoNT(ntSel));
$('ntgrid').addEventListener('click',()=>{PN.yaw=-0.62;PN.pitch=0.5},true);
let quizAns=null,score=[0,0];
// harder quiz: wrong answers are the moves you would mix it up with
const inv=m=>{const p=parseMove(m);return p.base+(p.amt===2?'2':p.amt===1?"'":'')};
const OPP={R:'L',L:'R',U:'D',D:'U',F:'B',B:'F',r:'l',l:'r',u:'d',d:'u',f:'b',b:'f',M:'R',E:'U',S:'F',x:'R',y:'U',z:'F'};
function lookalikes(m){const p=parseMove(m);const b=p.base,suf=p.amt===2?'2':p.amt===1?'':"'";const isq=p.amt!==2;
  const c=new Set([inv(m),b+'2',b+(isq?(suf?'':"'"):'')]);
  const o=OPP[b];if(o){c.add(o+(p.amt===2?'2':suf?'':"'"));c.add(o+suf)}           // same visual direction / same letter on the other side
  if('RLUDFB'.includes(b)){c.add(b.toLowerCase()+suf);c.add(({R:'M',L:'M',U:'E',D:'E',F:'S',B:'S'})[b]+(b==='R'||b==='U'||b==='B'?(suf?'':"'"):suf))}
  if('rludfb'.includes(b)){c.add(b.toUpperCase()+suf)}
  c.delete(m);return [...c].filter(x=>parseMove(x))}
$('nQuiz').addEventListener('click',async()=>{
  const pool=["R","R'","R2","L","L'","U","U'","U2","D","D'","F","F'","B","B'","M","M'","E","S","r","r'","l","u","f","x","x'","y","y'","z"];
  quizAns=pool[Math.random()*pool.length|0];
  const look=lookalikes(quizAns).sort(()=>Math.random()-.5);const opts=new Set([quizAns,...look.slice(0,5)]);
  while(opts.size<6)opts.add(pool[Math.random()*pool.length|0]);
  const arr=[...opts].sort(()=>Math.random()-.5);
  $('quiz').innerHTML=`<p>ท่าที่เพิ่งเห็นคืออะไร? (กด "ดูอีกครั้ง" ได้) ระวัง ตัวเลือกคล้ายกันมาก</p><div class="row opts">${arr.map(o=>`<button data-o="${o}">${mv(o)}</button>`).join('')}</div><p id="qres"></p>`;
  ntSel=quizAns;$('nTitle').textContent='ทายท่า';$('nDesc').textContent='';renderNT();document.querySelectorAll('#ntgrid .sel').forEach(b=>b.classList.remove('sel'));
  PN.yaw=-0.62;PN.pitch=0.5;demoNT(quizAns); // fixed standard view: yellow top, green front, orange right
});
$('quiz').addEventListener('click',e=>{const b=e.target.closest('button[data-o]');if(!b||!quizAns)return;const ok=b.dataset.o===quizAns;score[1]++;if(ok){score[0]++;if(score[0]>=5)window.rkPracticed?.()}
  $('qres').innerHTML=(ok?'<span class="ok">ถูกต้อง!</span> ':`<span class="bad">ยังไม่ใช่</span> คำตอบคือ <b>${mv(quizAns)}</b> `)+`(${spell(quizAns)}) ${explain(quizAns).t}: ${explain(quizAns).d} <span class="mute">(คะแนน ${score[0]}/${score[1]})</span>`;quizAns=null});

// ---------- boot ----------
renderNet();renderSteps();renderNT();P.draw();PN.draw();
const x=explain('R');$('nTitle').textContent='R: '+x.t;$('nDesc').textContent=spell('R')+' | '+x.d;
const h0=location.hash.slice(1);if(['home','drill','scan','solve','algs','notation','timer'].includes(h0)&&h0!=='solve')setTimeout(()=>showTab(h0));
}
