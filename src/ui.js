// ===== shared UI: colours, 3D player, move explanations, case pictures =====
const $=id=>document.getElementById(id);
const TH={U:'บน',D:'ล่าง',R:'ขวา',L:'ซ้าย',F:'หน้า',B:'หลัง'};
// ---------- colors ----------
const STD={white:[245,245,245],yellow:[255,213,0],red:[224,36,36],orange:[255,120,20],blue:[31,107,255],green:[19,160,91]};
const STDNAME={white:'ขาว',yellow:'เหลือง',red:'แดง',orange:'ส้ม',blue:'น้ำเงิน',green:'เขียว'};
const DEFAULT_SCHEME={U:'yellow',D:'white',F:'green',B:'blue',R:'orange',L:'red'};
let scheme={...DEFAULT_SCHEME}; // face letter -> std color name
const hex=c=>'#'+c.map(v=>Math.max(0,Math.min(255,v|0)).toString(16).padStart(2,'0')).join('');
// easy red/orange (settings, rk_cb): darker red + more golden orange, and/or a Thai letter (ด/ส) on those stickers.
// Display only: scanning still compares against STD.
const CBC={red:[160,0,30],orange:[255,140,0]},CBL={red:'ด',orange:'ส'};
const CB=Object.assign({easy:false,mark:false},safeLoad('rk_cb')||{});
const dispRGB=n=>CB.easy&&CBC[n]||STD[n];
const cbMark=n=>CB.mark&&CBL[n]||'';            // letter for a colour name ('' when off / not red-orange)
const cbInk=n=>n==='orange'?'#2a1500':'#fff';
const faceHex=f=>hex(dispRGB(scheme[f]));
const faceMark=f=>cbMark(scheme[f]);
const markHtml=f=>{const m=faceMark(f);return m?`<span class="cbm" style="color:${cbInk(scheme[f])}">${m}</span>`:''};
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
  constructor(cv,stat){Player.all.add(this);this.cv=cv;this.mask=null;this.ctx=cv.getContext('2d');this.st=SOLVED.slice();this.yaw=-0.62;this.pitch=0.5;this.anim=null;this.dpr=1;this.hint=null;
    if(stat)return;
    let drag=null;
    cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY,this.yaw,this.pitch];cv.setPointerCapture(e.pointerId)});
    cv.addEventListener('pointermove',e=>{if(!drag)return;this.yaw=drag[2]+(e.clientX-drag[0])*0.01;this.pitch=Math.max(-1.4,Math.min(1.4,drag[3]+(e.clientY-drag[1])*0.01));this.draw()});
    cv.addEventListener('pointerup',()=>drag=null);cv.addEventListener('pointercancel',()=>drag=null);
    const ro=new ResizeObserver(()=>this.resize());ro.observe(cv);
  }
  resize(){const w=this.cv.clientWidth;if(!w)return;this.dpr=window.devicePixelRatio||1;this.cv.width=this.cv.height=Math.round(w*this.dpr);this.draw()}
  // sticker index under a click (canvas CSS px), front-most face wins; needs this.pick=true
  hitAt(x,y){const k=this.dpr;x*=k;y*=k;const H=this.hits||[];for(let j=H.length-1;j>=0;j--){const P=H[j].poly;let ins=false;
    for(let i=0,m=P.length-1;i<P.length;m=i++){const [xi,yi]=P[i],[xm,ym]=P[m];if((yi>y)!==(ym>y)&&x<(xm-xi)*(y-yi)/(ym-yi)+xi)ins=!ins}if(ins)return H[j].si}return -1}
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
    const cam=[0,0,D];const hits=this.pick?(this.hits=[]):null,marks=[];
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
        if(si!==undefined){const cn=(this.scheme||scheme)[this.st[si]],gray=mask&&mask[si];ctx.fillStyle=gray?'#8a8f99':hex(dispRGB(cn));const q=quad(0.42);ctx.beginPath();q.forEach((pt,i)=>i?ctx.lineTo(...pt):ctx.moveTo(...pt));ctx.closePath();ctx.fill();
          const lt=!gray&&cbMark(cn);if(lt){const cx=(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,cy=(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4;
            const ar=Math.abs((q[0][0]-q[2][0])*(q[1][1]-q[3][1])-(q[1][0]-q[3][0])*(q[0][1]-q[2][1]))/2;const fs=Math.sqrt(ar)*0.5;
            if(fs>=6){ctx.save();ctx.globalAlpha=Math.min(1,ar/(fs*fs*1.6));ctx.fillStyle=cbInk(cn);ctx.font=`700 ${fs}px "IBM Plex Sans Thai",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(lt,cx,cy+fs*0.06);ctx.restore()}}
          if(hits)hits.push({si,poly:quad(0.5)});if(this.mark&&this.mark[si]&&!a)marks.push([quad(0.47),this.mark[si]]);}
      }
    }
    // outlines around marked stickers (tap-to-select in the F2L pair finder), drawn last so nothing covers them
    for(const [q,col] of marks){const lw=Math.max(3,W/110);for(const [c2,w] of [['#000',lw*2.1],[col,lw]]){ctx.strokeStyle=c2;ctx.lineWidth=w;ctx.lineJoin='round';ctx.beginPath();q.forEach((pt,i)=>i?ctx.lineTo(...pt):ctx.moveTo(...pt));ctx.closePath();ctx.stroke()}}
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
const LETTER={U:'Up = บน',D:'Down = ล่าง',R:'Right = ขวา',L:'Left = ซ้าย',F:'Front = หน้า',B:'Back = หลัง',M:'Middle = ชั้นกลาง (ระหว่าง L กับ R)',E:'Equator = เส้นศูนย์สูตร (ชั้นกลางแนวนอน)',S:'Standing = ชั้นกลางที่ตั้งขนานกับหน้า',x:'แกน x = พลิกทั้งลูกแบบ R',y:'แกน y = หมุนทั้งลูกแบบ U',z:'แกน z = เอียงทั้งลูกแบบ F'};
// what the letters themselves mean: R = Right, ' = prime (reverse), 2 = twice, lowercase = 2 layers
function spell(tok){const m=parseMove(tok);if(!m)return '';let b=m.base,low='rludfb'.includes(b);const B=low?b.toUpperCase():b;
  const parts=[`${b} = ${LETTER[B]}`+(low?' (ตัวเล็ก = 2 ชั้น)':'')];
  if(tok.includes("'"))parts.push("' ไพรม์ = หมุนกลับทิศ (ทวนเข็ม)");else if(tok.includes('2'))parts.push('2 = หมุน 2 ครั้ง (ครึ่งรอบ)');else parts.push('ไม่มีเครื่องหมาย = ตามเข็มนาฬิกา');
  return parts.join(', ')}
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
// move token as HTML: letter + separately styled 2 / prime so R and R' are easy to tell apart
function mv(tok){tok=String(tok);const mm=tok.match(/^(.*?)([2']*)$/);const base=mm[1],suf=mm[2];
  return `<span class="mv${suf.includes("'")?' isp':''}"><b>${base}</b>${suf.includes('2')?'<i class="m2">2</i>':''}${suf.includes("'")?'<i class="pr" aria-label="ไพรม์"></i>':''}</span>`}
function fmtAlg(alg){return String(alg||'').split(/(\s+|[()\[\]])/).map(x=>/^[A-Za-z]/.test(x)?mv(x):x.trim()?`<span class="par">${x}</span>`:'').join(' ')}
// line icons (stroke = currentColor) so they look the same on every device
const ICONS={home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
 camera:'<path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/>',
 cube:'<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="m3 7 9 5 9-5"/><path d="M12 12v10"/>',
 book:'<path d="M2 5h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z"/><path d="M22 5h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>',
 type:'<path d="M4 7V4h16v3"/><path d="M12 4v16"/><path d="M9 20h6"/>',
 timer:'<circle cx="12" cy="14" r="8"/><path d="M12 14v-4"/><path d="M10 2h4"/><path d="m19 7 1.5-1.5"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
 sliders:'<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
 trophy:'<path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
 trend:'<path d="m3 17 6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
 flame:'<path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-9-1 2-2 3-4 3 0-2-1-4-2-6-1 4-4 6-4 11 0 4 3 8 7 8z"/>',
 bulb:'<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
 check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
 download:'<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>',upload:'<path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 21h14"/>',
 chev:'<path d="m9 6 6 6-6 6"/>',dice:'<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>'};
function ic(n,cls='ico'){return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]||''}</svg>`}
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// small colored chip for a move token
function chipStyle(tok){const m=parseMove(tok);if(!m)return '';const b=m.base.toUpperCase();if(!'URFDLB'.includes(b))return '';
  const light=['white','yellow'].includes(scheme[b]);return `background:${faceHex(b)};color:${light?'#111':'#fff'}`}


// PLL arrows: which top-layer pieces swap/cycle, worked out from the algorithm itself.
// pre = the U turn(s) applied to the shown picture after setting up the case (rotates the arrows with it).
const _arw={};
function pllArrows(alg,pre=''){const key=alg+'|'+pre;if(_arw[key])return _arw[key];const id=Array.from({length:54},(_,i)=>i);let best=null;
  for(const j of ['','U','U2',"U'"]){const r=applyAlg(applyAlg(id,alg),j);const ar=[];for(const i of [0,1,2,3,5,6,7,8]){const q=r.indexOf(i);if(q!==i)ar.push([i,q])}if(!best||ar.length<best.length)best=ar}
  if(pre){const P=applyAlg(id,pre);best=best.map(([p,q])=>[P.indexOf(p),P.indexOf(q)])}
  return _arw[key]=best}
function svgLL(st,mode,arrows){
  const sz=20,g=2,o=sz*.55;const col=f=>mode==='oll'?(f===st[4]?faceHex(st[4]):'#8a8f99'):faceHex(f);
  let r='';const rect=(x,y,w,h,f)=>{r+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${col(f)}" stroke="#111" stroke-width="1"/>`;
    const m=mode!=='oll'&&faceMark(f);if(m)r+=`<text x="${x+w/2}" y="${y+h/2+.5}" font-size="${Math.min(w,h)*.78}" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="${cbInk(scheme[f])}" font-family="IBM Plex Sans Thai,sans-serif">${m}</text>`};
  const X0=o+g*2,Y0=o+g*2;
  for(let i=0;i<9;i++)rect(X0+(i%3)*(sz+g),Y0+Math.floor(i/3)*(sz+g),sz,sz,st[i]);
  for(let c=0;c<3;c++){
    rect(X0+c*(sz+g),Y0+3*(sz+g)+g,sz,o,st[18+c]);            // F top row
    rect(X0+(2-c)*(sz+g),g,sz,o,st[45+c]);                      // B top row
    rect(X0+3*(sz+g)+g,Y0+(2-c)*(sz+g),o,sz,st[9+c]);           // R top row
    rect(g,Y0+c*(sz+g),o,sz,st[36+c]);}                          // L top row
  if(arrows&&arrows.length){const cx=i=>X0+(i%3)*(sz+g)+sz/2,cy=i=>Y0+Math.floor(i/3)*(sz+g)+sz/2;const done=new Set();
    for(const [p,q] of arrows){if(done.has(q+'-'+p))continue;const both=arrows.some(([a,b])=>a===q&&b===p);done.add(p+'-'+q);
      let x1=cx(p),y1=cy(p),x2=cx(q),y2=cy(q);const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,sh=5;
      x1+=ux*sh;y1+=uy*sh;x2-=ux*sh;y2-=uy*sh;const col=p%2?'#1d4ed8':'#111';
      const head=(x,y,vx,vy)=>{const s=5.2,w=3.4;return `<polygon points="${x},${y} ${x-vx*s-vy*w},${y-vy*s+vx*w} ${x-vx*s+vy*w},${y-vy*s-vx*w}" fill="${col}"/>`};
      const ex=x2-ux*(5),ey=y2-uy*(5),sx=both?x1+ux*5:x1,sy=both?y1+uy*5:y1;
      r+=`<line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" stroke="#fff" stroke-opacity=".75" stroke-width="3.6" stroke-linecap="round"/><line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" stroke="${col}" stroke-width="1.8" stroke-linecap="round"/>`+head(x2,y2,ux,uy)+(both?head(x1,y1,-ux,-uy):'')}}
  const W=X0*2+3*sz+2*g;return `<svg viewBox="0 0 ${W} ${W}" role="img" aria-label="ภาพเคสมองจากด้านบน">${r}</svg>`;
}
function glossary(tk){const u=[...new Set(tk)];return u.map(m=>{const e=explain(m);return `<li><b class="chip" style="${chipStyle(m)}">${mv(m)}</b> <span class="mute">${spell(m)}</span> → ${e.t}</li>`}).join('')}
const F2LG=['มุมและขอบอยู่ชั้นบน','ขอบอยู่ในช่องแล้ว มุมอยู่ชั้นบน','มุมอยู่ในช่องแล้ว ขอบอยู่ชั้นบน','มุมและขอบอยู่ในช่องแต่ผิด'];
// gray out last-layer pieces (anything with the top colour), wherever they are
const CUBIE=STK.map(s=>STK.map((t,j)=>t.p.join()===s.p.join()?j:-1).filter(j=>j>=0));
function pairMask(st){return STK.map((s,i)=>CUBIE[i].length>1&&CUBIE[i].some(j=>st[j]==='U'))}

// ---------- easy red/orange: save + redraw everything that shows colours ----------
Player.all=new Set();
function setCB(o){Object.assign(CB,o);safeStore('rk_cb',{easy:CB.easy,mark:CB.mark});
  for(const p of Player.all){if(!p.cv.isConnected){Player.all.delete(p);continue}try{p.draw()}catch(_){}}
  window.dispatchEvent(new Event('rk-colours'))}
