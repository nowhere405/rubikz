// Beginner solver check: node tools/checklbl.js [how many random cubes]. Every step must reach its goal and keep the earlier ones.
const fs=require('fs'),S=__dirname+'/../src/';
const c=['core','lbl'].map(f=>fs.readFileSync(S+f+'.js','utf8').replace(/if\(typeof module[^\n]*\n?/g,'')).join('\n');
new Function('N',c+`
const at=(st,...fs)=>{const p=[0,0,0];for(const f of fs)FACE_N[f].forEach((v,k)=>{if(v)p[k]=v});return fs.map(f=>st[STK_IDX[key(p,FACE_N[f])]])};
const SIDE=['F','R','B','L'],CO=[['F','R'],['R','B'],['B','L'],['L','F']],C=LBL.ctr,home=(st,...fs)=>at(st,...fs).every((x,k)=>x===C(st,fs[k]));
const cross=s=>SIDE.every(f=>home(s,'D',f)),l1=s=>cross(s)&&CO.every(p=>home(s,'D',...p)),l2=s=>l1(s)&&CO.every(p=>home(s,...p));
const yc=s=>l2(s)&&SIDE.every(f=>at(s,'U',f)[0]==='U'),ye=s=>yc(s)&&SIDE.every(f=>home(s,'U',f));
const yp=s=>ye(s)&&CO.every(p=>at(s,'U',...p).sort().join()===['U',C(s,p[0]),C(s,p[1])].sort().join());
const GOAL=[s=>cross(s)||SIDE.every(f=>at(s,'U',f)[0]==='D'),cross,l1,l2,yc,ye,yp,LBL.isDone];
let bad=0,tot=0,max=0;const per=Array(8).fill(0),kinds={};const no=(m,s)=>{if(bad++<10)console.log('FAIL',m,s)};
const one=(scr)=>{let st=applyAlg(SOLVED,scr),n=0;const r=LBL.solve(st);
  r.forEach((g,k)=>{for(const p of g.parts){kinds[p.info.t]=(kinds[p.info.t]||0)+1;for(const x of p.segs)for(const m of x.m){st=applyMove(st,m);n++;per[k]++}
      if(p.piece&&!LBL.find(st,p.piece).length)no('piece '+p.piece,scr)}
    if(!GOAL[k](st))no('goal of step '+(k+1),scr);if(C(st,'U')!=='U')no('yellow not on top',scr)});
  if(r.length!==8)no('stages',scr);tot+=n;max=Math.max(max,n)};
one('');if(tot)no('solved cube needs moves','');
const F='URFDLB';for(let i=0;i<N;i++){let s=[],l='';while(s.length<25){const f=F[Math.random()*6|0];if(f===l)continue;l=f;s.push(f+['',"'",'2'][Math.random()*3|0])}one(s.join(' '))}
// cubes that are already part way (what a rescan in the middle gives)
for(const a of ['corner','right','left','cross','edges','place','twist'])for(const k of [1,2,3])for(const y of ['','y','y2',"y'"]){const u=tokens(Array(k).fill(LBL.ALG[a]).join(' ')).join(' ');one(u)}
for(const m of ['U','U2',"U'",'D','R2 L2','F']){one(m)}
// one step alone: from a random start, somebody who does what each hint says must reach the goal without breaking anything
const Q={"'":["'"],'2':['',''],'':['']},press=m=>Q[m.slice(1)].map(x=>m[0]+x); // the page only has quarter-turn buttons
let tries=0,longest=0,wrong=0,warned=0;
for(let k=1;k<=8;k++)for(let t=0;t<Math.max(20,N/20);t++){const st0=LBL.start(k);if(!LBL.ready(k,st0)||LBL.done(k,st0)||C(st0,'F')!=='F'){no('start of step '+k,toStr(st0));continue}
  const T=LBL.trainer(k,st0);let n=0;tries++;
  if(t%3===1&&k>2&&k<8){for(const m of tokens(LBL.ALG[['corner','right','cross','edges','place'][k-3]]).slice(0,3))T.go(m); // starts a formula on a piece of their own choice
    if(!T.hint().m)no('own formula not recognised, step '+k,toStr(st0))}
  while(!T.done&&n<400){let h=T.hint();
    if(t%3===2&&n===3&&h.m){const before=T.H.length,bad='LBF'.split('').find(f=>f!==h.m[0]);T.go(bad);const g=T.hint(); // one wrong turn
      if(g.lost){wrong++;for(let j=g.lost;j--;)T.undo();if(!T.hint().m||(k<8&&!LBL.ready(k,T.now)))no('taking back does not repair, step '+k,toStr(st0))}n++;continue}
    if(!h.m){no('hint lost, step '+k,toStr(st0)+' '+T.H.join(' '));break}
    if(h.warn&&!(k===8&&h.m==='D'))no('warning at the wrong turn',T.H.join(' '));if(h.warn)warned++;
    for(const q of press(h.m)){T.go(q);n++}}
  if(!T.done)no('step '+k+' not reached by following the hints',toStr(st0)+' '+T.H.join(' '));longest=Math.max(longest,n)}
console.log('single steps: '+tries+' tries, longest '+longest+' turns, wrong turns caught '+wrong+', last-D warnings '+warned);
console.log(N+' random cubes, '+bad+' failed, average '+(tot/N).toFixed(1)+' moves, longest '+max,per.map(x=>(x/N).toFixed(1)).join(' '),JSON.stringify(kinds));process.exitCode=bad?1:0`)(+process.argv[2]||2000);
