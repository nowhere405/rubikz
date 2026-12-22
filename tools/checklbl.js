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
console.log(N+' random cubes, '+bad+' failed, average '+(tot/N).toFixed(1)+' moves, longest '+max,per.map(x=>(x/N).toFixed(1)).join(' '),JSON.stringify(kinds));process.exitCode=bad?1:0`)(+process.argv[2]||2000);
