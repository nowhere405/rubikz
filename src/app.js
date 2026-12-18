{
const $=id=>document.getElementById(id);
const TH={U:'บน',D:'ล่าง',R:'ขวา',L:'ซ้าย',F:'หน้า',B:'หลัง'};
// ---------- colors ----------
const STD={white:[245,245,245],yellow:[255,213,0],red:[224,36,36],orange:[255,120,20],blue:[31,107,255],green:[19,160,91]};
const STDNAME={white:'ขาว',yellow:'เหลือง',red:'แดง',orange:'ส้ม',blue:'น้ำเงิน',green:'เขียว'};
const DEFAULT_SCHEME={U:'yellow',D:'white',F:'green',B:'blue',R:'orange',L:'red'};
let scheme={...DEFAULT_SCHEME}; // face letter -> std color name
const hex=c=>'#'+c.map(v=>Math.max(0,Math.min(255,v|0)).toString(16).padStart(2,'0')).join('');
const faceHex=f=>hex(STD[scheme[f]]);
const colName=f=>STDNAME[scheme[f]];
function rgb2lab([r,g,b]){
  const f=v=>{v/=255;return v>0.04045?((v+0.055)/1.055)**2.4:v/12.92};
  let R=f(r),G=f(g),B=f(b);
  let X=(R*.4124+G*.3576+B*.1805)/.95047,Y=R*.2126+G*.7152+B*.0722,Z=(R*.0193+G*.1192+B*.9505)/1.08883;
  const h=t=>t>0.008856?Math.cbrt(t):7.787*t+16/116;
  X=h(X);Y=h(Y);Z=h(Z);return [116*Y-16,500*(X-Y),200*(Y-Z)];
}
const labD=(a,b)=>{const A=rgb2lab(a),B=rgb2lab(b);return Math.hypot(A[0]-B[0],(A[1]-B[1])*1.4,(A[2]-B[2])*1.4)};
function nearestStd(c){let best,bd=1e9;for(const k in STD){const d=labD(c,STD[k]);if(d<bd){bd=d;best=k}}return best}
function safeStore(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function safeLoad(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}

// ---------- 3D player ----------
class Player{
  constructor(cv,stat){this.cv=cv;this.mask=null;this.ctx=cv.getContext('2d');this.st=SOLVED.slice();this.yaw=-0.62;this.pitch=0.5;this.anim=null;this.dpr=1;this.hint=null;
    if(stat)return;
    let drag=null;
    cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY,this.yaw,this.pitch];cv.setPointerCapture(e.pointerId)});
    cv.addEventListener('pointermove',e=>{if(!drag)return;this.yaw=drag[2]+(e.clientX-drag[0])*0.01;this.pitch=Math.max(-1.4,Math.min(1.4,drag[3]+(e.clientY-drag[1])*0.01));this.draw()});
    cv.addEventListener('pointerup',()=>drag=null);cv.addEventListener('pointercancel',()=>drag=null);
    const ro=new ResizeObserver(()=>this.resize());ro.observe(cv);
  }
  resize(){const w=this.cv.clientWidth;if(!w)return;this.dpr=window.devicePixelRatio||1;this.cv.width=this.cv.height=Math.round(w*this.dpr);this.draw()}
  resetView(){this.yaw=-0.62;this.pitch=0.5;this.draw()}
  set(st){this.st=st.slice();this.draw()}
  rot(v,ax,ang){const c=Math.cos(ang),s=Math.sin(ang);let [x,y,z]=v;
    if(ax===0)return [x,y*c-z*s,y*s+z*c];if(ax===1)return [x*c+z*s,y,-x*s+z*c];return [x*c-y*s,x*s+y*c,z]}
  view(v){let w=this.rot(v,1,this.yaw);w=this.rot(w,0,this.pitch);return w}
  draw(){
    const ctx=this.ctx,W=this.cv.width,H=this.cv.height;ctx.clearRect(0,0,W,H);
    const sc=W/6.2,D=12;
    const proj=v=>{const k=D/(D-v[2]);return [W/2+v[0]*sc*k,H/2-v[1]*sc*k]};
    const a=this.anim;let ax=-1,test=null,ang=0;
    if(a){const d=MDEF[a.m.base];ax=AX[d[0]];test=d[1];const eff=a.m.amt===3?-1:a.m.amt;ang=d[2]*eff*Math.PI/2*a.t}
    const mask=this.maskFn?this.maskFn(this.st):this.mask;
    const cubies=[];
    for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
      const p=[x,y,z];const moving=a&&test(p[ax]);
      const tr=v=>{let w=moving?this.rot(v,ax,ang):v;return this.view(w)};
      cubies.push({p,tr,depth:tr(p)[2]});
    }
    cubies.sort((u,v)=>u.depth-v.depth);
    const cam=[0,0,D];
    for(const c of cubies){
      const faces=[];
      for(const n of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){
        const ai=n.findIndex(v=>v!==0);const u=[0,1,2].filter(i=>i!==ai);
        const ctr=c.p.map((v,i)=>v+n[i]*0.5);
        const tc=c.tr(ctr),tn=c.tr(c.p.map((v,i)=>v+n[i]*1.5));const nn=tn.map((v,i)=>v-tc[i]);
        const toCam=cam.map((v,i)=>v-tc[i]);if(nn[0]*toCam[0]+nn[1]*toCam[1]+nn[2]*toCam[2]<=0)continue;
        const quad=s=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a1,b1])=>{const q=ctr.slice();q[u[0]]+=a1*s;q[u[1]]+=b1*s;return proj(c.tr(q))});
        ctx.fillStyle='#0c0c0e';ctx.beginPath();quad(0.5).forEach((pt,i)=>i?ctx.lineTo(...pt):ctx.moveTo(...pt));ctx.closePath();ctx.fill();
        const si=STK_IDX[key(c.p,n)];
        if(si!==undefined){ctx.fillStyle=mask&&mask[si]?'#8a8f99':faceHex(this.st[si]);ctx.beginPath();quad(0.42).forEach((pt,i)=>i?ctx.lineTo(...pt):ctx.moveTo(...pt));ctx.closePath();ctx.fill();}
      }
    }
    if(this.hint&&!a)this.drawArrows(proj,cam);
  }
  drawArrows(proj,cam){
    const m=parseMove(this.hint);if(!m)return;const d=MDEF[m.base];const ax=AX[d[0]],test=d[1];
    const eff=m.amt===3?-1:1;const ang=d[2]*eff*0.6;const ctx=this.ctx;const W=this.cv.width;
    const nz=p=>p.filter(v=>v!==0).length;
    for(const s of STK){
      if(!test(s.p[ax]))continue;
      // only stickers of edge cubies, or of face-center cubies when the whole cube turns
      const isRot='xyz'.includes(m.base);
      if(!(nz(s.p)===2||(isRot&&nz(s.p)===1)))continue;
      if(s.n[ax]!==0&&!isRot&&nz(s.p)!==2)continue;
      const c=s.p.map((v,i)=>v+s.n[i]*0.52);
      const tc=this.view(c),tn=this.view(s.p.map((v,i)=>v+s.n[i]*1.52)).map((v,i)=>v-tc[i]);
      const toCam=cam.map((v,i)=>v-tc[i]);if(tn[0]*toCam[0]+tn[1]*toCam[1]+tn[2]*toCam[2]<=0.05)continue;
      const pts=[];for(let k=0;k<=6;k++){const t=-0.5+k/6;pts.push(proj(this.view(this.rot(c,ax,ang*t))))}
      const lw=Math.max(3,W/90);
      for(const [col,w] of [['rgba(0,0,0,.75)',lw*2.2],['#fff',lw]]){
        ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';
        ctx.beginPath();pts.forEach((pt,i)=>i?ctx.lineTo(...pt):ctx.moveTo(...pt));ctx.stroke();
        const [x1,y1]=pts[5],[x2,y2]=pts[6];const an=Math.atan2(y2-y1,x2-x1),h=lw*2.6+(w-lw);
        ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x2+Math.cos(an)*h*.6,y2+Math.sin(an)*h*.6);
        ctx.lineTo(x2+Math.cos(an+2.4)*h,y2+Math.sin(an+2.4)*h);ctx.lineTo(x2+Math.cos(an-2.4)*h,y2+Math.sin(an-2.4)*h);ctx.closePath();ctx.fill();
      }
    }
  }
  play(tok,dur){const m=parseMove(tok);return new Promise(res=>{
    if(dur<=0){this.st=applyMove(this.st,m);this.draw();return res()}
    const t0=performance.now();const D=dur*(m.amt===2?1.4:1);
    const step=now=>{let t=Math.min(1,(now-t0)/D);t=t<.5?2*t*t:1-(-2*t+2)**2/2;this.anim={m,t};this.draw();
      if(now-t0<D)requestAnimationFrame(step);else{this.anim=null;this.st=applyMove(this.st,m);this.draw();res()}};
    requestAnimationFrame(step);})}
}

// ---------- move explanations ----------
const BASE_DESC={
  R:['ชั้นขวา','ดันขึ้น (สติกเกอร์ด้านหน้าเลื่อนขึ้นไปด้านบน)','ดึงลง (ด้านหน้าเลื่อนลงไปด้านล่าง)'],
  L:['ชั้นซ้าย','ดึงลง (ด้านหน้าเลื่อนลงไปด้านล่าง)','ดันขึ้น (ด้านหน้าเลื่อนขึ้นไปด้านบน)'],
  U:['ชั้นบน','ปัดไปทางซ้าย (ด้านหน้าไปอยู่ทางซ้าย)','ปัดไปทางขวา (ด้านหน้าไปอยู่ทางขวา)'],
  D:['ชั้นล่าง','ปัดไปทางขวา (ด้านหน้าไปอยู่ทางขวา)','ปัดไปทางซ้าย (ด้านหน้าไปอยู่ทางซ้าย)'],
  F:['ชั้นหน้า','หมุนตามเข็มนาฬิกา เหมือนเลี้ยวพวงมาลัยไปทางขวา','หมุนทวนเข็มนาฬิกา เหมือนเลี้ยวพวงมาลัยไปทางซ้าย'],
  B:['ชั้นหลัง','มองจากด้านหน้าจะหมุนทวนเข็ม (ด้านบนของชั้นหลังไปทางซ้าย)','มองจากด้านหน้าจะหมุนตามเข็ม (ด้านบนของชั้นหลังไปทางขวา)'],
  M:['ชั้นกลางแนวตั้ง (ระหว่าง L กับ R)','ทิศเดียวกับ L: ดึงลง','ทิศเดียวกับ R: ดันขึ้น'],
  E:['ชั้นกลางแนวนอน (ระหว่าง U กับ D)','ทิศเดียวกับ D: ปัดไปทางขวา','ทิศเดียวกับ U: ปัดไปทางซ้าย'],
  S:['ชั้นกลางขนานกับหน้า','ทิศเดียวกับ F: ตามเข็มนาฬิกา','ทิศเดียวกับ F\': ทวนเข็มนาฬิกา'],
  x:['พลิกทั้งลูก','แบบ R: ด้านหน้าพลิกขึ้นไปเป็นด้านบน','แบบ R\': ด้านหน้าพลิกลงไปเป็นด้านล่าง'],
  y:['หมุนทั้งลูก','แบบ U: ด้านขวาหมุนมาเป็นด้านหน้า','แบบ U\': ด้านซ้ายหมุนมาเป็นด้านหน้า'],
  z:['เอียงทั้งลูก','แบบ F: ตามเข็มนาฬิกา','แบบ F\': ทวนเข็มนาฬิกา'],
};
const SLICE_BETWEEN={M:['L','R'],E:['U','D'],S:['F','B'],x:['R','L'],y:['U','D'],z:['F','B']};
function explain(tok){
  const m=parseMove(tok);if(!m)return {t:tok,d:''};
  let b=m.base,wide=false;
  if('rludfb'.includes(b)){wide=true;b=b.toUpperCase()}
  const [layer,cw,ccw]=BASE_DESC[b];
  const dir=m.amt===2?'ครึ่งรอบ (180°)':m.amt===1?'ตามเข็มนาฬิกา':'ทวนเข็มนาฬิกา';
  const hint=m.amt===2?'หมุนทิศไหนก็ได้ ผลเหมือนกัน':m.amt===1?cw:ccw;
  if('URFDLB'.includes(b)){const c=colName(b);
    return {t:`หน้าสี${c}${wide?' 2 ชั้น':''} ${dir}`,d:(m.amt===2?'':`ตามเข็ม/ทวนเข็ม ให้นับตอนมองหน้าสี${c}ตรง ๆ `)+`(หน้านี้อยู่${TH[b]}: ${hint})`,col:b};}
  const [p1,p2]=SLICE_BETWEEN[b];
  if('MES'.includes(b))return {t:`ชั้นกลางระหว่างสี${colName(p1)}กับสี${colName(p2)} ${dir}`,d:hint};
  return {t:`${layer} ${dir}`,d:hint};
}
// small colored chip for a move token
function chipStyle(tok){const m=parseMove(tok);if(!m)return '';const b=m.base.toUpperCase();if(!'URFDLB'.includes(b))return '';
  const light=['white','yellow'].includes(scheme[b]);return `background:${faceHex(b)};color:${light?'#111':'#fff'}`}

// ---------- tabs ----------
function showTab(t){document.querySelectorAll('nav .tab').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));
  document.querySelectorAll('main>section').forEach(s=>s.classList.toggle('on',s.id===t));
  if(t==='solve')P.resize();if(t==='notation')PN.resize();if(t==='algs')renderAlgs();}
document.querySelectorAll('nav .tab').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.t)));

// ---------- scan / net editor ----------
// facelets: face letter per index (which center color it matches)
let facelets=safeLoad('rk_facelets')||SOLVED.slice();
const sv=safeLoad('rk_scheme');if(sv)scheme=sv;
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
  if(i%9===4){ // center: change its color name
    const f=FACES[Math.floor(i/9)];const names=Object.keys(STD);const cur=names.indexOf(scheme[f]);
    const nxt=names[(cur+1)%6];const other=FACES.split('').find(g=>scheme[g]===nxt);if(other)scheme[other]=scheme[f];scheme[f]=nxt;safeStore('rk_scheme',scheme);
  }else facelets[i]=brush;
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
  $('faceInstr').innerHTML=left.length?`ยังขาด ${left.length} หน้า โชว์หน้าไหนก่อนก็ได้ แอปดูจากสีตรงกลางเอง แค่ถือให้ถูกทิศ:<br>`+left.map(holdText).join('<br>'):'ครบ 6 หน้าแล้ว';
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
const live={hist:[],t:0,auto:true,mirror:true};
function stopLive(msg){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}$('btnSnap').hidden=true;$('btnLive').textContent='เปิดกล้องสด';pc.style.transform='';document.querySelectorAll('#box i').forEach(i=>i.style.background='');if(msg)$('camMsg').textContent=msg}
function liveTick(){
  const s=sample();const cls=s.map(nearestStd);
  const cells=document.querySelectorAll('#box i');
  cells.forEach((el,d)=>{const r=Math.floor(d/3),c=d%3;const raw=live.mirror?r*3+(2-c):d;const col=hex(STD[cls[raw]]);
    el.style.background=`radial-gradient(circle,${col} 0 26%,rgba(0,0,0,.55) 27% 31%,transparent 32%)`});
  live.hist.push(cls.join());if(live.hist.length>7)live.hist.shift();
  const stable=live.hist.length>=7&&live.hist.every(h=>h===live.hist[0]);
  const f=faceFor(s[4],true);const seen=faceFor(s[4],false);
  if(live.auto&&stable&&f&&f===seen){capture(s,f);live.hist=[];
    pc.animate&&pc.animate([{filter:'brightness(2)'},{filter:'none'}],{duration:300});}
  else if(stable&&scanned[seen])$('camMsg').textContent=`✓ หน้าสี${colName(seen)}บันทึกแล้ว หมุนไปโชว์หน้าอื่นได้เลย`;
  else $('camMsg').textContent='ถือนิ่ง ๆ ให้หน้าลูกบาศก์พอดีกรอบ แอปจะจับภาพเอง (จุดสีบนกรอบคือสีที่อ่านได้ตอนนี้)';
}
$('btnLive').addEventListener('click',async()=>{
  if(stream)return stopLive('ปิดกล้องแล้ว');
  try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1280}}});vid.srcObject=stream;await vid.play();
    const fm=stream.getVideoTracks()[0].getSettings().facingMode;live.mirror=fm!=='environment';pc.style.transform=live.mirror?'scaleX(-1)':'';
    $('btnSnap').hidden=false;$('btnLive').textContent='ปิดกล้อง';live.hist=[];
    const loop=now=>{if(!stream)return;showPhoto(vid);if(now-live.t>110){live.t=now;liveTick()}requestAnimationFrame(loop)};requestAnimationFrame(loop);
  }catch(err){$('camMsg').textContent='เปิดกล้องไม่ได้ ('+(err.name||'error')+') ลองกดอนุญาตกล้องในเบราว์เซอร์ หรือใช้ปุ่ม "ถ่ายรูป / เลือกรูป" แทน'}
});
$('btnSnap').addEventListener('click',()=>{live.auto=!live.auto;$('btnSnap').textContent=live.auto?'จับอัตโนมัติ: เปิด':'จับอัตโนมัติ: ปิด'});
function sample(){
  const cs=box.s/3,out=[];
  for(let r=0;r<3;r++)for(let c=0;c<3;c++){
    const x0=box.x*pc.width+c*cs+cs*.3,y0=box.y*pc.height+r*cs+cs*.3,w=Math.max(1,cs*.4|0);
    const d=pctx.getImageData(x0|0,y0|0,w,w).data;const px=[];
    for(let i=0;i<d.length;i+=4)px.push([d[i],d[i+1],d[i+2]]);
    px.sort((a,b)=>(a[0]+a[1]+a[2])-(b[0]+b[1]+b[2]));const mid=px.slice(px.length*.2|0,px.length*.8|0||1);
    out.push([0,1,2].map(k=>mid.reduce((s,p)=>s+p[k],0)/mid.length));}
  return out;
}
function capture(smp,f){
  f=f||faceFor(smp[4],false);scanned[f]=smp;
  classify();renderSteps();
  const left=ORDER.split('').filter(g=>!scanned[g]);
  if(!stream){$('photoWrap').hidden=true;$('photoCtl').hidden=true;}
  if(!left.length){stopLive();$('photoWrap').hidden=true;$('photoCtl').hidden=true;$('camMsg').textContent='ครบ 6 หน้าแล้ว! ตรวจสีในผังแล้วกด "แก้เลย"'}
  else $('camMsg').textContent=`บันทึกหน้าสี${colName(f)}แล้ว`;
}
$('btnUse').addEventListener('click',()=>capture(sample()));
renderSteps();
function classify(){
  const fs=Object.keys(scanned);if(!fs.length)return;
  // fix duplicate scheme names if any (keep display distinct)
  const centers={};for(const f of fs)centers[f]=scanned[f][4];
  const items=[];
  for(const f of fs)for(let i=0;i<9;i++){if(i===4)continue;for(const g of fs)items.push([labD(scanned[f][i],centers[g]),f,i,g])}
  items.sort((a,b)=>a[0]-b[0]);const cnt={},got={};for(const g of fs)cnt[g]=1;
  const full=fs.length===6;
  for(const [d,f,i,g] of items){const k=f+i;if(got[k])continue;if(full&&cnt[g]>=9)continue;got[k]=g;cnt[g]++}
  for(const f of fs){const base=FACES.indexOf(f)*9;for(let i=0;i<9;i++)facelets[base+i]=i===4?f:got[f+i]}
  const used={};for(const f of FACES){if(used[scheme[f]]){const free=Object.keys(STD).find(n=>!Object.values(scheme).includes(n));if(free)scheme[f]=free}used[scheme[f]]=1}
  safeStore('rk_facelets',facelets);safeStore('rk_scheme',scheme);renderNet();
  $('scanMsg').innerHTML=full?'<p class="hint">สแกนครบ 6 หน้าแล้ว ตรวจสีกับลูกจริงอีกรอบ แล้วกด "แก้เลย"</p>':'';
}

// ---------- validation ----------
function validate(st){
  const cnt={};for(const c of st)cnt[c]=(cnt[c]||0)+1;
  for(const f of FACES)if(cnt[f]!==9)return `สี${colName(f)}มี ${cnt[f]||0} ช่อง (ต้องมี 9) ลองแตะแก้ช่องที่ผิด`;
  try{const c=Cube.fromString(st.join(''));
    // check pieces: compare permutation/orientation sanity
    const ok=c.cp.slice().sort().join()==='0,1,2,3,4,5,6,7'&&c.ep.slice().sort((a,b)=>a-b).join()==='0,1,2,3,4,5,6,7,8,9,10,11';
    if(!ok||c.cp.includes(undefined)||c.ep.includes(undefined)||c.co.includes(undefined)||c.eo.includes(undefined))return 'มีชิ้นที่สีไม่ถูกต้อง (ชิ้นแบบนี้ไม่มีอยู่จริง) ตรวจหน้าที่สแกนอีกครั้ง';
    if(c.co.reduce((a,b)=>a+b,0)%3)return 'มุมบิดอยู่ 1 ชิ้น (ลูกนี้แก้ไม่ได้ หรือสแกนสีมุมผิด)';
    if(c.eo.reduce((a,b)=>a+b,0)%2)return 'ขอบกลับด้านอยู่ 1 ชิ้น (ลูกนี้แก้ไม่ได้ หรือสแกนสีขอบผิด)';
    const par=a=>{let p=0;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(a[i]>a[j])p^=1;return p};
    if(par(c.cp)!==par(c.ep))return 'มีสองชิ้นสลับกันอยู่ (ลูกนี้แก้ไม่ได้ หรือสแกนผิด)';
  }catch(e){return 'อ่านลูกบาศก์ไม่ได้ ตรวจสีอีกครั้ง'}
  return null;
}

// ---------- Kociemba worker ----------
let worker=null,workerReady=false,pendingFast=null;
try{
  const src=document.getElementById('lib-cube').textContent+'\n'+document.getElementById('lib-solve').textContent+
   `\nCube.initSolver();postMessage({ready:true});onmessage=e=>{try{const c=Cube.fromString(e.data.s);postMessage({id:e.data.id,sol:c.solve()})}catch(err){postMessage({id:e.data.id,err:String(err)})}};`;
  worker=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));
  worker.onmessage=e=>{if(e.data.ready){workerReady=true;if(pendingFast)worker.postMessage(pendingFast);return}
    if(e.data.id===job.id)onFast(e.data)};
}catch(e){worker=null}

// ---------- solve view ----------
const P=new Player($('cv')),PN=new Player($('cvN'));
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
function svgLL(st,mode){
  const sz=20,g=2,o=sz*.55;const col=f=>mode==='oll'?(f===st[4]?faceHex(st[4]):'#8a8f99'):faceHex(f);
  let r='';const rect=(x,y,w,h,f)=>r+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${col(f)}" stroke="#111" stroke-width="1"/>`;
  const X0=o+g*2,Y0=o+g*2;
  for(let i=0;i<9;i++)rect(X0+(i%3)*(sz+g),Y0+Math.floor(i/3)*(sz+g),sz,sz,st[i]);
  for(let c=0;c<3;c++){
    rect(X0+c*(sz+g),Y0+3*(sz+g)+g,sz,o,st[18+c]);            // F top row
    rect(X0+(2-c)*(sz+g),g,sz,o,st[45+c]);                      // B top row
    rect(X0+3*(sz+g)+g,Y0+(2-c)*(sz+g),o,sz,st[9+c]);           // R top row
    rect(g,Y0+c*(sz+g),o,sz,st[36+c]);}                          // L top row
  const W=X0*2+3*sz+2*g;return `<svg viewBox="0 0 ${W} ${W}" role="img" aria-label="ภาพเคสมองจากด้านบน">${r}</svg>`;
}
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
function glossary(tk){const u=[...new Set(tk)];return u.map(m=>{const e=explain(m);return `<li><b style="${chipStyle(m)};padding:0 6px;border-radius:6px">${m}</b> ${e.t}</li>`}).join('')}
function renderStages(){
  const st=seqFor();let idx=0;const fk=job.marks[focusIdx()];
  $('stages').innerHTML=st.map((s,k)=>{
    const [t,d]=stageTitle(s,k);const tk=tokens(s.moves);const start=idx;idx+=tk.length;
    const doneS=job.i>=start+tk.length&&tk.length&&k!==fk;
    if(k!==fk)return `<div class="stage mini" data-s="${start}"><h4>${doneS?'✓ ':''}<span class="tag">${tk.length} ท่า</span>${t}</h4></div>`;
    const pic=(s.kind==='oll'||s.kind==='pll'||(s.kind==='case'&&s.ll))?`<div style="width:110px;float:right;margin-left:8px">${svgLL(applyAlg(stateAt(start),s.pre||''),s.kind==='oll'||s.ll==='oll'?'oll':'pll')}</div>`:'';
    return `<div class="stage on">${pic}<h4><span class="tag">${tk.length} ท่า</span>${t}</h4><p class="mute">${d}</p>
      <div class="moves">${tk.map((m,j)=>`<span data-i="${start+j}" style="${chipStyle(m)}">${m}</span>`).join('')}</div>
      ${tk.length?`<details class="gloss" open><summary>ตัวย่อที่ใช้ในขั้นนี้</summary><ul>${glossary(tk)}</ul></details>`:''}</div>`}).join('')||'<p class="mute">กำลังคำนวณ…</p>';
  $('moveCount').textContent=job.moves.length?`รวม ${job.moves.length} ท่า`:'';
  markChips();
}
function markChips(){document.querySelectorAll('#stages .moves span').forEach(s=>{const i=+s.dataset.i;s.className=i<job.i-1?'done':i===job.i-1?'cur':''})}
let lastStage=-1;
function updateCur(){
  if(!job.moves.length){$('curMove').textContent='–';$('stepInfo').textContent='';return}
  const fk=job.marks[focusIdx()];if(fk!==lastStage){lastStage=fk;renderStages()}else markChips();
  const n=job.moves.length;
  $('pBack').disabled=job.i===0;$('pAgain').disabled=job.i===0;$('pNext').disabled=job.i>=n;
  $('pNext').textContent=job.i===0?'เริ่มท่าแรก ▶':job.i>=n?'เสร็จแล้ว':'ท่าถัดไป ▶';
  const up=job.moves[job.i];
  $('upNext').innerHTML=up?`ท่าต่อไป: <b style="${chipStyle(up)};padding:0 6px;border-radius:6px">${up}</b> ${explain(up).t}`:'';
  if(job.i===0||job.atStart){$('curMove').textContent='พร้อม';$('curMove').style.cssText='font-size:32px';$('curTitle').textContent=job.i?'กด "ท่าถัดไป" เพื่อเริ่มขั้นนี้':'ถือลูกให้ตรงกับภาพ แล้วกด "เริ่มท่าแรก"';$('curDesc').textContent='ลูกบนจอจะหมุนให้ดูช้า ๆ ทีละท่า ทำตามบนลูกจริงไปพร้อมกัน';$('stepInfo').textContent=job.i?`เริ่มขั้นนี้ที่ท่าที่ ${job.i+1} จาก ${n}`:`ทั้งหมด ${n} ท่า`;return}
  const m=job.moves[job.i-1];const e=explain(m);
  $('stepInfo').textContent=`ท่าที่ ${job.i} จาก ${n}`;
  $('curMove').textContent=m;$('curMove').style.cssText=e.col?`color:${faceHex(e.col)};-webkit-text-stroke:1.5px #0008`:'';
  $('curTitle').textContent=e.t;$('curDesc').textContent=e.d+(job.i>=n?' ✓ เสร็จแล้ว! ทุกหน้าเป็นสีเดียวกัน':'');
}
let busy=false,playing=false;
const dur=()=>2100-+$('speed').value;
async function next(){if(busy||job.i>=job.moves.length)return false;busy=true;job.atStart=false;job.i++;updateCur();await P.play(job.moves[job.i-1],dur());busy=false;return true}
async function again(){if(busy||job.i<=0)return;busy=true;P.set(stateAt(job.i-1));await new Promise(r=>setTimeout(r,350));await P.play(job.moves[job.i-1],dur());busy=false}
async function back(){if(busy||job.i<=0)return;busy=true;job.atStart=false;const m=job.moves[job.i-1];job.i--;updateCur();await P.play(invertAlg(m),dur()*.7);busy=false}
async function jump(i,atStart){stopPlay();while(busy)await new Promise(r=>setTimeout(r,30));job.i=i;job.atStart=!!atStart&&i>0;P.set(stateAt(i));updateCur()}
async function playLoop(){playing=true;$('pPlay').textContent='⏸ หยุด';while(playing&&await next()){await new Promise(r=>setTimeout(r,dur()*.6))}stopPlay()}
function stopPlay(){playing=false;$('pPlay').textContent='เล่นอัตโนมัติ'}
$('pNext').addEventListener('click',()=>{stopPlay();next()});$('pBack').addEventListener('click',()=>{stopPlay();back()});
$('pAgain').addEventListener('click',()=>{stopPlay();again()});$('pStart').addEventListener('click',()=>jump(0));
$('pPlay').addEventListener('click',()=>playing?stopPlay():playLoop());$('pView').addEventListener('click',()=>P.resetView());
// keyboard: Space = next move, Ctrl = previous move (only on the solve tab, not while typing)
addEventListener('keydown',e=>{
  if(!$('solve').classList.contains('on')||e.repeat)return;
  if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))return;
  if(e.code==='Space'){e.preventDefault();document.activeElement?.blur?.();stopPlay();next()}
  else if(e.key==='Control'){e.preventDefault();stopPlay();back()}
});
$('stages').addEventListener('click',e=>{const s=e.target.closest('span[data-i]');if(s)return jump(+s.dataset.i+1);const g=e.target.closest('.stage.mini');if(g)jump(+g.dataset.s,true)});
function setMode(m){job.mode=m;$('mCfop').setAttribute('aria-selected',m==='cfop');$('mFast').setAttribute('aria-selected',m==='fast');stopPlay();buildSeq();}
$('mCfop').addEventListener('click',()=>{if(job.cfop)setMode('cfop')});
$('mFast').addEventListener('click',()=>{if(job.cfop)setMode('fast');if(!job.fast)$('stages').innerHTML=workerReady?'<p class="mute">กำลังคำนวณ…</p>':'<p class="mute">กำลังเตรียมตัวคำนวณทางลัด (ครั้งแรกใช้เวลาไม่กี่วินาที)…</p>'});
function onFast(d){if(d.err){job.fast='';return}job.fast=d.sol;if(job.mode==='fast')buildSeq()}
function startSolve(st,label){
  P.maskFn=null;stopPlay();job={...job,id:job.id+1,start:st.slice(),cfop:null,fast:null,mode:'cfop',custom:null};
  $('mCfop').hidden=$('mFast').hidden=false;
  try{job.cfop=CF.solve(st)}catch(e){$('scanMsg').innerHTML=`<p class="err">${e.message}</p>`;return}
  setMode('cfop');showTab('solve');
  $('holdHint').innerHTML=`${label?label+'<br>':''}ถือให้สี<b>${colName('D')}</b>อยู่ล่าง สี<b>${colName('F')}</b>อยู่หน้า (สี${colName('R')}อยู่ขวา) แล้วหมุนตามทีละท่า`;
  const msg={id:job.id,s:st.join('')};if(worker){if(workerReady)worker.postMessage(msg);else pendingFast=msg}
}
$('btnSolve').addEventListener('click',()=>{const err=validate(facelets);if(err){$('scanMsg').innerHTML=`<p class="err">${err}</p>`;return}
  if(facelets.join('')===SOLVED.join('')){$('scanMsg').innerHTML='<p class="hint">ลูกนี้แก้แล้ว ลองสแกนลูกที่ยังไม่เสร็จ หรือกด "สุ่มโจทย์ฝึก"</p>';return}
  startSolve(facelets);});
$('btnScramble').addEventListener('click',()=>{
  const F6='URFDLB';let s=[],last='';
  while(s.length<20){const f=F6[Math.random()*6|0];if(f===last||('UD RL FB'.includes(last+f)&&last>f)&&0)continue;if(f===last)continue;last=f;s.push(f+['',"'",'2'][Math.random()*3|0])}
  const scr=s.join(' ');scheme={...DEFAULT_SCHEME};safeStore('rk_scheme',scheme);
  facelets=applyAlg(SOLVED,scr);safeStore('rk_facelets',facelets);renderNet();
  startSolve(facelets,`โจทย์: เริ่มจากลูกที่แก้แล้ว ถือสี${colName('D')}ไว้ล่าง สี${colName('F')}ไว้หน้า แล้วหมุนตามนี้ <b>${scr}</b>`);
});

// ---------- notation tab ----------
const NT=["R","R'","R2","L","L'","L2","U","U'","U2","D","D'","D2","F","F'","F2","B","B'","B2","M","M'","E","E'","S","S'","r","r'","l","u","f","x","x'","y","y'","z","z'"];
let ntSel='R';
function renderNT(){$('ntgrid').innerHTML=NT.map(m=>`<button data-m="${m}" class="${m===ntSel?'sel':''}">${m}</button>`).join('')}
async function demoNT(m){if(PN.anim)return;PN.set(SOLVED);await new Promise(r=>setTimeout(r,250));await PN.play(m,1200);}
$('ntgrid').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;ntSel=b.dataset.m;renderNT();const x=explain(ntSel);$('nTitle').textContent=`${ntSel}: ${x.t}`;$('nDesc').textContent=x.d;$('quiz').innerHTML='';demoNT(ntSel)});
$('nAgain').addEventListener('click',()=>demoNT(ntSel));
let quizAns=null,score=[0,0];
$('nQuiz').addEventListener('click',async()=>{
  const pool=["R","R'","L","L'","U","U'","D","D'","F","F'","B","B'","R2","U2","M","M'"];
  quizAns=pool[Math.random()*pool.length|0];const opts=new Set([quizAns]);while(opts.size<4)opts.add(pool[Math.random()*pool.length|0]);
  const arr=[...opts].sort(()=>Math.random()-.5);
  $('quiz').innerHTML=`<p>ท่าที่เพิ่งเห็นคืออะไร? (กด "ดูอีกครั้ง" ได้)</p><div class="row opts">${arr.map(o=>`<button data-o="${o}">${o}</button>`).join('')}</div><p id="qres"></p>`;
  ntSel=quizAns;$('nTitle').textContent='ทายท่า';$('nDesc').textContent='';renderNT();document.querySelectorAll('#ntgrid .sel').forEach(b=>b.classList.remove('sel'));demoNT(quizAns);
});
$('quiz').addEventListener('click',e=>{const b=e.target.closest('button[data-o]');if(!b||!quizAns)return;const ok=b.dataset.o===quizAns;score[1]++;if(ok)score[0]++;
  $('qres').innerHTML=(ok?'<span class="ok">ถูกต้อง!</span> ':`<span class="bad">ยังไม่ใช่</span> คำตอบคือ <b>${quizAns}</b> `)+`${explain(quizAns).t}: ${explain(quizAns).d} <span class="mute">(คะแนน ${score[0]}/${score[1]})</span>`;quizAns=null});

// ---------- algorithm library ----------
let aSet='f2l';let learned=safeLoad('rk_learned')||{};
const F2LG=['มุมและขอบอยู่ชั้นบน','ขอบอยู่ในช่องแล้ว มุมอยู่ชั้นบน','มุมอยู่ในช่องแล้ว ขอบอยู่ชั้นบน','มุมและขอบอยู่ในช่องแต่ผิด'];
// gray out last-layer pieces (anything with the top colour), wherever they are
const CUBIE=STK.map(s=>STK.map((t,j)=>t.p.join()===s.p.join()?j:-1).filter(j=>j>=0));
function pairMask(st){return STK.map((s,i)=>CUBIE[i].length>1&&CUBIE[i].some(j=>st[j]==='U'))}
function algItems(){
  if(aSet==='oll')return OLL.map(([n,name,a])=>({id:'o'+n,t:'#'+n,sub:name,a}));
  if(aSet==='pll')return PLL.map(([n,a])=>({id:'p'+n,t:n,sub:'',a}));
  return F2L.map(([g,a],i)=>({id:'f'+i,t:'#'+(i+1),sub:F2LG[g],a,g}));
}
function renderAlgs(){
  const keep=scheme;scheme=DEFAULT_SCHEME;
  const list=algItems();let lastG=-1;
  $('algList').innerHTML=list.map(c=>{let h='';
    if(aSet==='f2l'&&c.g!==lastG){lastG=c.g;h=`<h3 style="grid-column:1/-1;margin-top:8px">${F2LG[c.g]}</h3>`}
    const pic=aSet==='f2l'?`<canvas width="220" height="220" data-a="${c.a}" style="width:100%;aspect-ratio:1"></canvas>`:svgLL(applyAlg(SOLVED,invertAlg(c.a)),aSet);
    return h+`<div class="alg ${learned[c.id]?'learned':''}" data-id="${c.id}" tabindex="0">${pic}<div class="n">${c.t} ${aSet==='f2l'?'':`<span class="mute">${c.sub}</span>`}${learned[c.id]?' <span class="ok">✓</span>':''}</div><code>${c.a}</code></div>`}).join('');
  document.querySelectorAll('#algList canvas').forEach(cv=>{const pl=new Player(cv,true);pl.yaw=-0.62;pl.pitch=0.55;const st=applyAlg(SOLVED,invertAlg(cv.dataset.a));pl.st=st;pl.mask=pairMask(st);pl.draw()});
  scheme=keep;
  const tot=list.length,got=list.filter(c=>learned[c.id]).length;$('learnCount').textContent=`จำได้แล้ว ${got}/${tot}`;
}
function setASet(s){aSet=s;for(const [id,v] of [['aF2l','f2l'],['aOll','oll'],['aPll','pll']])$(id).setAttribute('aria-selected',s===v);renderAlgs()}
$('aF2l').addEventListener('click',()=>setASet('f2l'));
$('aOll').addEventListener('click',()=>setASet('oll'));$('aPll').addEventListener('click',()=>setASet('pll'));
function openCase(id){
  const k=id[0];let alg,title,ll=null;
  if(k==='o'){const c=OLL.find(x=>'o'+x[0]===id);alg=c[2];title=`OLL #${c[0]} (${c[1]})`;ll='oll'}
  else if(k==='p'){const c=PLL.find(x=>'p'+x[0]===id);alg=c[1];title=`PLL ${c[0]}-perm`;ll='pll'}
  else{const i=+id.slice(1);alg=F2L[i][1];title=`F2L เคส #${i+1}: ${F2LG[F2L[i][0]]}`}
  scheme={...DEFAULT_SCHEME};renderNet();stopPlay();
  job={...job,id:job.id+1,start:applyAlg(SOLVED,invertAlg(alg)),mode:'custom',custom:{stages:[{kind:'case',pre:'',title,desc:k==='f'?`ใส่คู่มุม-ขอบ (สีส่วนที่ไม่เกี่ยวเป็นสีเทา) ลงช่องระหว่างหน้าสี${colName('F')}กับสี${colName('R')} สูตร: ${alg}`:`สูตร: ${alg}`,moves:alg,ll}]}};
  P.maskFn=k==='f'?pairMask:null;
  $('mCfop').hidden=$('mFast').hidden=true;
  showTab('solve');buildSeq();
  $('holdHint').innerHTML=`ฝึกเคส: ถือสี${colName('U')}ไว้บน สี${colName('F')}ไว้หน้า ทำท่าตามทีละท่า`;
}
$('algList').addEventListener('click',e=>{const d=e.target.closest('.alg');if(d)openCase(d.dataset.id)});
$('algList').addEventListener('keydown',e=>{const d=e.target.closest('.alg');if(d&&e.key==='Enter')openCase(d.dataset.id)});
$('algList').addEventListener('dblclick',e=>{const d=e.target.closest('.alg');if(!d)return;e.preventDefault();learned[d.dataset.id]=!learned[d.dataset.id];safeStore('rk_learned',learned);renderAlgs()});
{let t=null;$('algList').addEventListener('pointerdown',e=>{const d=e.target.closest('.alg');if(!d)return;t=setTimeout(()=>{learned[d.dataset.id]=!learned[d.dataset.id];safeStore('rk_learned',learned);renderAlgs();t='done'},600)});
 $('algList').addEventListener('pointerup',e=>{if(t==='done'){e.preventDefault()}else clearTimeout(t)});
 $('algList').addEventListener('click',e=>{if(t==='done'){e.stopImmediatePropagation();t=null}},true);}

// ---------- boot ----------
renderNet();renderSteps();renderNT();P.draw();PN.draw();
const x=explain('R');$('nTitle').textContent='R: '+x.t;$('nDesc').textContent=x.d;
}
