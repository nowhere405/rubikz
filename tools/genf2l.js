const C=require('../src/core.js');const {STK,permFor,parseMove,applyAlg,invertAlg,SOLVED,toStr}=C;
const MV="R R2 R' U U2 U' F F2 F'".split(' ');
const nz=p=>p.filter(v=>v!==0).length;
const partners=STK.map((s,i)=>STK.map((t,j)=>j!==i&&t.p.join()===s.p.join()?j:-1).filter(j=>j>=0));
const perm=m=>{const t=parseMove(m);return permFor(t.base,t.amt)};
const P={};for(const m of MV)P[m]=perm(m);
const find=(st,col,others)=>{for(let i=0;i<54;i++){if(st[i]!==col)continue;const pc=partners[i].map(j=>st[j]);if(pc.length===others.length&&others.every(o=>pc.includes(o)))return i}};
// tracked stickers: cross edges D-F,D-R,D-B,D-L ; pairs (corner D sticker, edge first-color sticker)
const TR=st=>[find(st,'D',['F']),find(st,'D',['R']),find(st,'D',['B']),find(st,'D',['L']),
 find(st,'D',['F','R']),find(st,'F',['R']),find(st,'D',['R','B']),find(st,'R',['B']),find(st,'D',['B','L']),find(st,'B',['L']),find(st,'D',['L','F']),find(st,'L',['F'])];
const goal=TR(SOLVED);
// BFS tables per tracked pair-of-stickers group
function table(idxs){const key=a=>a.join(',');const T=new Map();let fr=[idxs.map(i=>goal[i])];T.set(key(fr[0]),0);let d=0;
 while(fr.length){const nx=[];for(const s of fr)for(const m of MV){const n=s.map(v=>P[m][v]);const k=key(n);if(!T.has(k)){T.set(k,d+1);nx.push(n)}}fr=nx;d++}return {T,idxs,key}}
const tabs=[table([0,1,2,3]),table([4,5]),table([6,7]),table([8,9]),table([10,11])];
const h=s=>{let m=0;for(const t of tabs){const v=t.T.get(t.idxs.map(i=>s[i]).join(','));if(v>m)m=v}return m};
const FACE={R:1,U:0,F:2};
function solve(st){const s0=TR(st);
 for(let d=0;d<=14;d++){const path=[];
  const dfs=(s,g,last)=>{const hh=h(s);if(hh===0)return true;if(g+hh>d)return false;
   for(const m of MV){if(last===m[0])continue;const n=s.map(v=>P[m][v]);path.push(m);if(dfs(n,g+1,m[0]))return true;path.pop()}return false};
  if(dfs(s0,0,null))return path.join(' ');}
}
// enumerate pair states
const GEN=["U","R U R'","R U' R'","F' U F","F' U' F","R U2 R'"];
const seen=new Map();let fr=[SOLVED];const pk=st=>{const t=TR(st);return t[4]+','+t[5]};seen.set(pk(SOLVED),SOLVED);
while(fr.length){const nx=[];for(const st of fr)for(const g of GEN){const n=applyAlg(st,g);const k=pk(n);if(!seen.has(k)){seen.set(k,n);nx.push(n)}}fr=nx}
console.error('pair states',seen.size);
// group by AUF
const done=new Set();const cases=[];
const inSlot=i=>STK[i].p[1]!==1;
for(const [k,st] of seen){if(done.has(k))continue;const vars=[];let s=st;
 for(let a=0;a<4;a++){done.add(pk(s));vars.push(s);s=applyAlg(s,'U')}
 if(toStr(st)===toStr(SOLVED))continue;
 let best=null;for(const v of vars){const al=solve(v);const sc=al.split(' ').length*10+(al.match(/F/g)||[]).length;if(!best||sc<best.sc)best={al,sc,v}}
 const t=TR(best.v);const g=(inSlot(t[4])?1:0)*2+(inSlot(t[5])?1:0);
 // verify: alg applied to case state solves F2L
 const after=TR(applyAlg(best.v,best.al));if(after.join()!==goal.join())throw 'bad';
 cases.push({g,a:best.al});}
cases.sort((x,y)=>x.g-y.g||x.a.split(' ').length-y.a.split(' ').length);
console.error('cases',cases.length);
console.log('const F2L='+JSON.stringify(cases.map(c=>[c.g,c.a]))+';');
