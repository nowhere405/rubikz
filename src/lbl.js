// ===== Beginner solver: layer by layer in 8 steps, few algorithms, yellow stays on top the whole time =====
// solve(st) -> 8 stages; each has parts {piece, info, segs:[{l:label, m:[moves]}]}. "y" turns the whole cube so the
// working spot is always at the front right, the way beginners are taught. Check: node tools/checklbl.js
const LBL=(function(){
  const ALG={corner:"R U R' U'",right:"U R U' R' U' F' U F",left:"U' L' U L U F U' F'",cross:"F R U R' U' F'",edges:"R U R' U R U2 R' U",place:"U R U' L' U R' U' L",twist:"R' D' R D"};
  const T4=['',"","2","'"],turn=(f,k)=>{k=(k%4+4)%4;return k?[f+T4[k]]:[]};
  const cubie=(...fs)=>{const p=[0,0,0];for(const f of fs)FACE_N[f].forEach((v,k)=>{if(v)p[k]=v});return fs.map(f=>STK_IDX[key(p,FACE_N[f])])};
  const at=(st,...fs)=>cubie(...fs).map(i=>st[i]);
  const ctr=(st,f)=>st[FACES.indexOf(f)*9+4];
  const home=(st,...fs)=>at(st,...fs).every((c,k)=>c===ctr(st,fs[k]));
  const same=(a,b)=>a.slice().sort().join()===b.slice().sort().join();
  const SIDE=['F','R','B','L'],CORN=[['F','R'],['R','B'],['B','L'],['L','F']];
  const run=(st,ms)=>ms.reduce(applyMove,st);
  // --- daisy: shortest way to get one more white edge beside the yellow centre, keeping the ones already there
  const DM="U U' U2 F F' F2 R R' R2 L L' L2 B B' B2".split(' '),DP=DM.map(m=>{const t=parseMove(m);return permFor(t.base,t.amt)});
  const petals=SIDE.map(f=>cubie('U',f)[0]);
  const EDGES=[];for(const a of FACES)for(const b of FACES)if(FACE_N[a].every((v,k)=>!v||!FACE_N[b][k]))EDGES.push([a,b]);
  const whites=st=>EDGES.map(([a,b])=>cubie(a,b)).filter(([i])=>st[i]==='D').map(([i,j])=>({i,side:st[j]}));
  function petalStep(st){
    const w=whites(st),n0=w.filter(x=>petals.includes(x.i)).length;if(n0===4)return null;
    let fr=[{p:w.map(x=>x.i),m:[]}];const seen=new Set([fr[0].p.join()]);
    for(;;){const nx=[];for(const s of fr)for(let k=0;k<DM.length;k++){if(s.m.length&&s.m[s.m.length-1][0]===DM[k][0])continue;
        const p=s.p.map(i=>DP[k][i]),id=p.join();if(seen.has(id))continue;seen.add(id);const m=s.m.concat(DM[k]);
        if(p.filter(i=>petals.includes(i)).length>n0){const x=w[p.findIndex((i,j)=>petals.includes(i)&&!petals.includes(w[j].i))];return {side:x.side,from:x.i,m}}
        nx.push({p,m})}
      fr=nx}}
  function solve(st){
    const out=[];let cur;
    const stage=k=>out.push(cur={k,parts:[]});
    const part=(piece,info,...segs)=>{segs=segs.filter(s=>s.m.length);for(const s of segs)st=run(st,s.m);cur.parts.push({piece,info,segs})};
    const seg=(l,m)=>({l,m:typeof m==='string'?tokens(m):m});
    const crossOK=()=>SIDE.every(f=>home(st,'D',f));
    // 1 daisy
    stage(1);if(!crossOK())while(petalStep(st)){let b=null; // hold the cube so the turns happen in front, not at the back or left
      for(const y of [0,1,3,2]){const s=petalStep(run(st,turn('y',y))),cost=s.m.length*9+s.m.filter(m=>'LB'.includes(m[0])).length*4+(y?1:0);if(!b||cost<b.cost)b={...s,y,cost}}
      part(['D',b.side],{t:'petal',from:STK[b.from]},seg('หันลูก',turn('y',b.y)),seg('พาขึ้น',b.m))}
    // 2 white cross
    stage(2);while(!crossOK()){let b=null;
      for(let k=0;k<4;k++){const s=run(st,turn('U',k));for(const f of SIDE){const [w,c]=at(s,'U',f),cost=(k?1:0)+(f==='F'?0:1);if(w==='D'&&c===ctr(s,f)&&(!b||cost<b.cost))b={k,f,c,cost}}}
      part(['D',b.c],{t:'down',c:b.c},seg('จัดที่',turn('U',b.k)),seg('หันลูก',turn('y',SIDE.indexOf(b.f))),seg('พลิกลง',['F2']))}
    // 3 white corners: repeat one short algorithm until the corner drops in
    stage(3);for(;;){let b=null,bad=null;
      for(let y=0;y<4;y++){const s=run(st,turn('y',y)),want=['D',ctr(s,'F'),ctr(s,'R')];if(home(s,'D','F','R'))continue;if(bad===null)bad=y;
        for(let u=0;u<4;u++){let q=run(s,turn('U',u));const own=same(at(q,'D','F','R'),want);
          if(!same(at(q,'U','F','R'),want)&&!(own&&u===0))continue;
          let n=0;while(!home(q,'D','F','R')){q=run(q,tokens(ALG.corner));n++}
          const cost=n*4+(u?1:0)+(y?1:0);if(!b||cost<b.cost)b={y,u,n,want,own,cost}}}
      if(bad===null)break;
      if(b)part(b.want,{t:'corner',own:b.own,n:b.n},seg('หันลูก',turn('y',b.y)),seg('จัดที่',turn('U',b.u)),...Array.from({length:b.n},(_,i)=>seg(b.n>1?`รอบ ${i+1}`:'สูตร',ALG.corner)));
      else part(at(run(st,turn('y',bad)),'D','F','R'),{t:'cornerOut'},seg('หันลูก',turn('y',bad)),seg('ดึงออก',ALG.corner))}
    // 4 middle edges
    stage(4);for(;;){let b=null,bad=null;
      for(let y=0;y<4;y++){const s=run(st,turn('y',y));if(bad===null&&!home(s,'F','R'))bad=y;
        for(let u=0;u<4;u++){const [top,fr]=at(run(s,turn('U',u)),'U','F');if(top==='U'||fr==='U'||fr!==ctr(s,'F'))continue;
          const cost=(u?1:0)+(y?1:0);if(!b||cost<b.cost)b={y,u,cost,piece:[top,fr],dir:top===ctr(s,'R')?'right':'left',to:top}}}
      if(bad===null)break;
      if(b)part(b.piece,{t:'middle',dir:b.dir,front:b.piece[1],to:b.to},seg('หันลูก',turn('y',b.y)),seg('จัดที่',turn('U',b.u)),seg(b.dir==='right'?'สูตรลงขวา':'สูตรลงซ้าย',ALG[b.dir]));
      else part(at(run(st,turn('y',bad)),'F','R'),{t:'middleOut'},seg('หันลูก',turn('y',bad)),seg('ดึงออก',ALG.right))}
    // 5 yellow cross: dot -> L -> line -> cross
    stage(5);for(;;){const up=s=>SIDE.map(f=>at(s,'U',f)[0]==='U'),n=up(st).filter(Boolean).length;if(n===4)break;
      let u=0;if(n===2)for(;u<4;u++){const [f,r,b,l]=up(run(st,turn('U',u)));if((l&&b)||(l&&r))break}
      const [,r,,l]=up(run(st,turn('U',u)));
      part(null,{t:'ycross',shape:n===0?'dot':l&&r?'line':'ell'},seg('จัดที่',turn('U',u)),seg('สูตร',ALG.cross))}
    // 6 yellow edges match the side centres
    stage(6);{const ok=s=>SIDE.map(f=>at(s,'U',f)[1]===ctr(s,f));
      for(;;){let done=null,b=null;for(const u of [0,1,3,2]){const o=ok(run(st,turn('U',u)));if(o.every(Boolean)){done=u;break}
          if(!b)for(let y=0;y<4;y++){const s=ok(run(st,[...turn('U',u),...turn('y',y)]));if(s[1]&&s[2]){b={u,y};break}}}
        if(done!==null){if(done)part(null,{t:'edgesTurn'},seg('จัดที่',turn('U',done)));break}
        if(b)part(null,{t:'edges'},seg('จัดที่',turn('U',b.u)),seg('หันลูก',turn('y',b.y)),seg('สูตร',ALG.edges));
        else part(null,{t:'edgesOpp'},seg('สูตร',ALG.edges))}}
    // 7 yellow corners to their own corner (they may still be twisted)
    stage(7);{const ok=s=>CORN.map(([a,b])=>same(at(s,'U',a,b),['U',ctr(s,a),ctr(s,b)]));
      while(!ok(st).every(Boolean)){let y=0;for(;y<4;y++)if(ok(run(st,turn('y',y)))[0])break;
        if(y<4)part(at(run(st,turn('y',y)),'U','F','R'),{t:'place'},seg('หันลูก',turn('y',y)),seg('สูตร',ALG.place));
        else part(null,{t:'placeNone'},seg('สูตร',ALG.place))}}
    // 8 twist the corners one at a time; only the top layer turns between corners
    stage(8);for(;;){let u=0;for(;u<4;u++)if(at(run(st,turn('U',u)),'U','F','R')[0]!=='U')break;if(u===4)break;
      let q=run(st,turn('U',u)),n=0;const piece=at(q,'U','F','R');while(at(q,'U','F','R')[0]!=='U'||n%2){q=run(q,tokens(ALG.twist));n++}
      part(piece,{t:'twist',n},seg('จัดที่',turn('U',u)),...Array.from({length:n},(_,i)=>seg(`รอบ ${i+1}`,ALG.twist)))}
    for(let u=1;u<4;u++)if(!FACES.split('').every(f=>[...Array(9).keys()].every(i=>st[FACES.indexOf(f)*9+i]===ctr(st,f)))&&at(run(st,turn('U',u)),'U','F')[1]===ctr(st,'F')){part(null,{t:'last'},seg('ปิดท้าย',turn('U',u)));break}
    return out;
  }
  const isDone=st=>[0,1,2,3,4,5].every(f=>[...Array(9).keys()].every(i=>st[f*9+i]===st[f*9+4]));
  // where a piece is now: its sticker positions (used to outline it on the 3D cube)
  const find=(st,piece)=>{if(!piece)return [];for(const s of CUBS)if(s.length===piece.length&&same(s.map(i=>st[i]),piece))return s;return []};
  const CUBS=[];{const g={};STK.forEach((s,i)=>(g[s.p.join()]=g[s.p.join()]||[]).push(i));CUBS.push(...Object.values(g))}
  return {solve,ALG,isDone,find,ctr};
})();
