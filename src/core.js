// ===== Cube model (facelets, URFDLB order like Kociemba / cubejs) =====
const FACES='URFDLB';
const FACE_N={U:[0,1,0],R:[1,0,0],F:[0,0,1],D:[0,-1,0],L:[-1,0,0],B:[0,0,-1]};
const STK=[]; // {p:[x,y,z], n:[x,y,z], f:'U'}
(function(){
  for(const f of FACES)for(let r=0;r<3;r++)for(let c=0;c<3;c++){
    let x,y,z;
    if(f==='U'){x=c-1;y=1;z=r-1}
    if(f==='R'){x=1;y=1-r;z=1-c}
    if(f==='F'){x=c-1;y=1-r;z=1}
    if(f==='D'){x=c-1;y=-1;z=1-r}
    if(f==='L'){x=-1;y=1-r;z=c-1}
    if(f==='B'){x=1-c;y=1-r;z=-1}
    STK.push({p:[x,y,z],n:FACE_N[f],f});
  }
})();
const AX={x:0,y:1,z:2};
function rotV(v,ax,q){ // rotate vector by q*90deg about axis (right-hand)
  q=((q%4)+4)%4; let [x,y,z]=v;
  for(let i=0;i<q;i++){
    if(ax===0){[y,z]=[-z,y]} else if(ax===1){[z,x]=[-x,z]} else {[x,y]=[-y,x]}
  }
  return [x,y,z];
}
// move defs: axis, layer test (on coordinate along axis), base quarter turns
const MDEF={
  U:['y',v=>v===1,-1], D:['y',v=>v===-1,1], R:['x',v=>v===1,-1], L:['x',v=>v===-1,1],
  F:['z',v=>v===1,-1], B:['z',v=>v===-1,1],
  M:['x',v=>v===0,1], E:['y',v=>v===0,1], S:['z',v=>v===0,-1],
  x:['x',v=>true,-1], y:['y',v=>true,-1], z:['z',v=>true,-1],
  r:['x',v=>v>=0,-1], l:['x',v=>v<=0,1], u:['y',v=>v>=0,-1], d:['y',v=>v<=0,1],
  f:['z',v=>v>=0,-1], b:['z',v=>v<=0,1],
};
const key=(p,n)=>p.join(',')+'|'+n.join(',');
const STK_IDX={}; STK.forEach((s,i)=>STK_IDX[key(s.p,s.n)]=i);
const PERM={}; // PERM[name][i] = destination index of sticker at i
function parseMove(t){
  let m=t.match(/^([URFDLBMESxyzurfdlb])(w?)(2|'|2'|3)?$/);
  if(!m) return null;
  let base=m[1]; if(m[2]) base=base.toLowerCase();
  let amt=m[3]==="'"?3:(m[3]==='2'||m[3]==="2'")?2:m[3]==='3'?3:1;
  return {base,amt,name:base+(amt===2?'2':amt===3?"'":'')};
}
function permFor(base,amt){
  const k=base+amt; if(PERM[k]) return PERM[k];
  const [a,test,q]=MDEF[base]; const ax=AX[a];
  const P=new Array(54);
  for(let i=0;i<54;i++){const s=STK[i];
    if(test(s.p[ax])){P[i]=STK_IDX[key(rotV(s.p,ax,q*amt),rotV(s.n,ax,q*amt))]} else P[i]=i;}
  return PERM[k]=P;
}
function tokens(alg){return alg.replace(/[()\[\]]/g,' ').trim().split(/\s+/).filter(Boolean)}
function applyMove(st,t){const m=typeof t==='string'?parseMove(t):t; if(!m) throw new Error('bad move '+t);
  const P=permFor(m.base,m.amt); const o=new Array(54); for(let i=0;i<54;i++)o[P[i]]=st[i]; return o;}
function applyAlg(st,alg){for(const t of tokens(alg))st=applyMove(st,t);return st}
function invertAlg(alg){return tokens(alg).reverse().map(t=>{const m=parseMove(t);return m.base+(m.amt===2?'2':m.amt===1?"'":'')}).join(' ')}
const SOLVED=Array.from({length:54},(_,i)=>FACES[Math.floor(i/9)]);
const toStr=st=>st.join('');
// simplify consecutive same-face moves
function simplify(alg){
  const out=[];
  for(const t of tokens(alg)){const m=parseMove(t);
    const last=out[out.length-1];
    if(last&&last.base===m.base){last.amt=(last.amt+m.amt)%4; if(!last.amt)out.pop();}
    else out.push({base:m.base,amt:m.amt});}
  return out.map(m=>m.base+(m.amt===2?'2':m.amt===3?"'":'')).join(' ');
}
if(typeof module!=='undefined') module.exports={FACES,STK,parseMove,permFor,applyMove,applyAlg,invertAlg,SOLVED,toStr,tokens,simplify,rotV};
