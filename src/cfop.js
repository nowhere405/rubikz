// ===== CFOP-style staged solver (cross + F2L by search, OLL/PLL by table) =====
const CF=(function(){
  const MV18="U U2 U' R R2 R' F F2 F' D D2 D' L L2 L' B B2 B'".split(' ');
  const MV15=MV18.filter(m=>m[0]!=='D');
  const nz=p=>p.filter(v=>v!==0).length;
  const partners=STK.map((s,i)=>STK.map((t,j)=>j!==i&&t.p.join()===s.p.join()?j:-1).filter(j=>j>=0));
  const ES=STK.map((s,i)=>nz(s.p)===2?i:-1).filter(i=>i>=0); // 24 edge stickers
  const CS=STK.map((s,i)=>nz(s.p)===3?i:-1).filter(i=>i>=0);
  const eIdx={},cIdx={};ES.forEach((s,i)=>eIdx[s]=i);CS.forEach((s,i)=>cIdx[s]=i);
  const perm=m=>{const t=parseMove(m);return permFor(t.base,t.amt)};
  const ET={},CT={}; // move tables on 0..23
  for(const m of MV18){const P=perm(m);ET[m]=ES.map(s=>eIdx[P[s]]);CT[m]=CS.map(s=>cIdx[P[s]]);}
  const faceOf=i=>STK[i].f;
  // find sticker (in facelet index) at solved position with given face & partner faces
  const solvedSticker=(face,others,isCorner)=>{
    for(let i=0;i<54;i++){if(faceOf(i)!==face)continue;const pf=partners[i].map(faceOf);
      if(pf.length===others.length&&others.every(o=>pf.includes(o)))return i;}
  };
  const findSticker=(st,col,others)=>{
    for(let i=0;i<54;i++){if(st[i]!==col)continue;const pc=partners[i].map(j=>st[j]);
      if(pc.length===others.length&&others.every(o=>pc.includes(o)))return i;}
    return -1;
  };
  const SIDES=['F','R','B','L'];
  const SLOTS=[['F','R'],['R','B'],['B','L'],['L','F']];
  const SLOTNAME={FR:'หน้า-ขวา (FR)',RB:'ขวา-หลัง (BR)',BL:'หลัง-ซ้าย (BL)',LF:'ซ้าย-หน้า (FL)'};
  // cross table
  const crossGoal=SIDES.map(x=>eIdx[solvedSticker('D',[x])]);
  const enc4=a=>((a[0]*24+a[1])*24+a[2])*24+a[3];
  let CROSS=null;
  function buildCross(){
    CROSS=new Int8Array(331776).fill(-1);let fr=[crossGoal.slice()];CROSS[enc4(crossGoal)]=0;let d=0;
    while(fr.length){const nx=[];for(const s of fr)for(const m of MV18){const t=ET[m];const n=[t[s[0]],t[s[1]],t[s[2]],t[s[3]]];const k=enc4(n);if(CROSS[k]<0){CROSS[k]=d+1;nx.push(n)}}fr=nx;d++;}
  }
  // pair tables
  const PAIRS=SLOTS.map(([a,b])=>{
    const cg=cIdx[solvedSticker('D',[a,b])], eg=eIdx[solvedSticker(a,[b])];
    const T=new Int8Array(576).fill(-1);T[cg*24+eg]=0;let fr=[[cg,eg]],d=0;
    while(fr.length){const nx=[];for(const [c,e] of fr)for(const m of MV15){const n=[CT[m][c],ET[m][e]];const k=n[0]*24+n[1];if(T[k]<0){T[k]=d+1;nx.push(n)}}fr=nx;d++;}
    return {a,b,T,name:SLOTNAME[a+b]};
  });
  const AXIS={U:0,D:0,R:1,L:1,F:2,B:2};
  function crossSolve(st){
    if(!CROSS)buildCross();
    let s=SIDES.map(x=>{const i=findSticker(st,'D',[x]);return eIdx[i]});
    const out=[];
    while(CROSS[enc4(s)]>0){const d=CROSS[enc4(s)];
      for(const m of MV18){const t=ET[m];const n=[t[s[0]],t[s[1]],t[s[2]],t[s[3]]];if(CROSS[enc4(n)]===d-1){out.push(m);s=n;break}}}
    return out;
  }
  // IDA* for next pair
  function f2lStep(st,done,only){
    if(!CROSS)buildCross();
    const cross=SIDES.map(x=>eIdx[findSticker(st,'D',[x])]);
    const pairs=PAIRS.map(P=>[cIdx[findSticker(st,'D',[P.a,P.b])],eIdx[findSticker(st,P.a,[P.b])]]);
    const todo=only!=null?[only]:[0,1,2,3].filter(i=>!done.includes(i));
    let nodes=0;
    for(let depth=0;depth<=14;depth++){
      for(const ti of todo){
        const keep=done.concat([ti]);
        const path=[];
        const dfs=(cr,pr,g,last)=>{
          nodes++;
          let h=CROSS[enc4(cr)];
          for(const i of keep){const v=PAIRS[i].T[pr[i][0]*24+pr[i][1]];if(v>h)h=v}
          if(h===0)return true;
          if(g+h>depth)return false;
          for(const m of MV15){const f=m[0];
            if(last&&(last===f||(AXIS[last]===AXIS[f]&&last>f)))continue;
            const t=ET[m],c=CT[m];
            const ncr=[t[cr[0]],t[cr[1]],t[cr[2]],t[cr[3]]];
            const npr=pr.map(p=>[c[p[0]],t[p[1]]]);
            path.push(m);if(dfs(ncr,npr,g+1,f))return true;path.pop();}
          return false;
        };
        if(dfs(cross,pairs,0,null))return {slot:ti,moves:path.slice(),nodes};
      }
    }
    return null;
  }
  const isPairDone=(st,i)=>{const P=PAIRS[i];return P.T[cIdx[findSticker(st,'D',[P.a,P.b])]*24+eIdx[findSticker(st,P.a,[P.b])]]===0};
  const AUF=['',"U","U2","U'"];
  const uOriented=st=>[0,1,2,3,4,5,6,7,8].every(i=>st[i]===st[4]);
  const solved=st=>{for(let f=0;f<6;f++)for(let i=0;i<9;i++)if(st[f*9+i]!==st[f*9+4])return false;return true};
  function ollStep(st){
    if(uOriented(st))return {skip:true,pre:'',alg:'',n:0};
    for(const p of AUF)for(const [n,name,a] of OLL){if(uOriented(applyAlg(applyAlg(st,p),a)))return {pre:p,alg:a,n,name};}
    return null;
  }
  function pllStep(st){
    for(const q of AUF)if(solved(applyAlg(st,q)))return {skip:true,pre:'',alg:'',post:q,n:''};
    for(const p of AUF)for(const [n,a] of PLL){const s2=applyAlg(applyAlg(st,p),a);for(const q of AUF)if(solved(applyAlg(s2,q)))return {pre:p,alg:a,post:q,n};}
    return null;
  }
  // full staged solve. st: facelet array with face letters (centers define colors)
  function solve(st){
    const stages=[];
    const cr=crossSolve(st);stages.push({kind:'cross',moves:cr.join(' ')});st=applyAlg(st,cr.join(' '));
    const done=[0,1,2,3].filter(i=>isPairDone(st,i));
    while(done.length<4){const r=f2lStep(st,done);if(!r)throw new Error('F2L search failed');
      const mv=r.moves.join(' ');stages.push({kind:'f2l',slot:PAIRS[r.slot].name,a:PAIRS[r.slot].a,b:PAIRS[r.slot].b,moves:mv});st=applyAlg(st,mv);
      for(let i=0;i<4;i++)if(!done.includes(i)&&isPairDone(st,i))done.push(i);}
    const o=ollStep(st);if(!o)throw new Error('OLL not found (ลูกบาศก์อาจสแกนผิด)');
    const om=simplify((o.pre+' '+o.alg).trim());stages.push({kind:'oll',n:o.n,name:o.name,skip:!!o.skip,pre:o.pre,alg:o.alg,moves:om});st=applyAlg(st,om);
    const p=pllStep(st);if(!p)throw new Error('PLL not found (ลูกบาศก์อาจสแกนผิด)');
    const pm=simplify([p.pre,p.alg,p.post].join(' ').trim());stages.push({kind:'pll',n:p.n,skip:!!p.skip,pre:p.pre,alg:p.alg,post:p.post,moves:pm});
    return stages;
  }
  return {solve,crossSolve,f2lStep,buildCross,isPairDone,PAIRS};
})();
if(typeof module!=='undefined') module.exports=CF;
