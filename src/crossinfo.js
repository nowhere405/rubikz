// ===== explain the cross: what each move does, and how it compares to solving edges one by one =====
const CX=(function(){
  const MV="U U2 U' R R2 R' F F2 F' D D2 D' L L2 L' B B2 B'".split(' ');
  const nz=p=>p.filter(v=>v!==0).length;
  const PART=STK.map((s,i)=>STK.findIndex((t,j)=>j!==i&&t.p.join()===s.p.join()));
  const ES=STK.map((s,i)=>nz(s.p)===2?i:-1).filter(i=>i>=0);const eI={};ES.forEach((s,k)=>eI[s]=k);
  const ET={};for(const m of MV){const t=parseMove(m);const P=permFor(t.base,t.amt);ET[m]=ES.map(s=>eI[P[s]])}
  const SIDES=['F','R','B','L'];
  const goal={};for(const X of SIDES)goal[X]=eI[ES.find(i=>STK[i].f==='D'&&STK[PART[i]].f===X)];
  const loc=(st,X)=>eI[ES.find(i=>st[i]==='D'&&st[PART[i]]===X)];
  const tables={};
  function table(set){const key=set.join('');if(tables[key])return tables[key];
    const n=set.length,enc=a=>a.reduce((s,v)=>s*24+v,0);const T=new Int8Array(24**n).fill(-1);
    let fr=[set.map(X=>goal[X])];T[enc(fr[0])]=0;let d=0;
    while(fr.length){const nx=[];for(const s of fr)for(const m of MV){const t=ET[m];const q=s.map(v=>t[v]);const k=enc(q);if(T[k]<0){T[k]=d+1;nx.push(q)}}fr=nx;d++}
    return tables[key]=s=>T[enc(s)]}
  const dist=(st,set)=>set.length?table(set)(set.map(X=>loc(st,X))):0;
  const solved=(st,X)=>loc(st,X)===goal[X];
  // edges sitting correctly on the bottom relative to each other (best D turn)
  function relSet(st){let best=[];for(const k of['','D','D2',"D'"]){const s=k?applyMove(st,k):st;const ok=SIDES.filter(X=>solved(s,X));if(ok.length>best.length)best=ok}return best}
  const posName=(st,X)=>{const i=ES.find(j=>st[j]==='D'&&st[PART[j]]===X);const f=STK[i].f,g=STK[PART[i]].f;
    if(f==='D')return solved(st,X)?'อยู่ที่แล้ว':`อยู่ชั้นล่างแล้ว แต่ยังไม่ตรงกับจุดกลาง`;
    if(g==='D')return 'อยู่ชั้นล่างแต่กลับด้าน (ขาวไม่ได้หันลง)';
    if(f==='U')return `อยู่ชั้นบน ขาวหันขึ้น (บนหน้า${colName('U')})`;
    if(g==='U')return `อยู่ชั้นบน ขาวหันออกด้านข้าง (หน้า${colName(f)})`;
    return `อยู่ชั้นกลาง ระหว่างหน้า${colName(f)}กับหน้า${colName(g)}`};
  const en=X=>`ขาว-${colName(X)}`;
  function analyze(start,moves){
    const SIDE=SIDES;
    // one-by-one (beginner style): each step solves one more edge without breaking the previous ones
    let st=start,done=[],oneByOne=0;const greedy=[];
    while(done.length<4){let best=null;for(const X of SIDE.filter(x=>!done.includes(x))){const d=dist(st,done.concat([X]));if(!best||d<best.d)best={X,d}}
      // play it out to continue from the real state
      const set=done.concat([best.X]);let s=st;for(let g=0;g<20&&dist(s,set)>0;g++){const cur=dist(s,set);for(const m of MV){const n=applyMove(s,m);if(dist(n,set)===cur-1){s=n;break}}}
      oneByOne+=best.d;greedy.push([best.X,best.d]);done=set;st=s}
    const where=SIDE.map(X=>[X,posName(start,X)]);
    const notes=[];const tech=new Set();st=start;
    moves.forEach((m,k)=>{const n=applyMove(st,m);const last=k===moves.length-1;
      const absB=SIDE.filter(X=>solved(st,X)),absA=SIDE.filter(X=>solved(n,X));
      const relB=relSet(st),relA=relSet(n);
      const newly=absA.filter(X=>!absB.includes(X));const lost=absB.filter(X=>!absA.includes(X));
      const relNew=relA.length>relB.length?relA.filter(X=>!relB.includes(X)):[];
      const closer=SIDE.filter(X=>!absA.includes(X)&&dist(n,[X])<dist(st,[X]));
      let t='';
      if(m[0]==='D'&&!lost.length&&newly.length){t=`หมุนชั้นล่างทีเดียว ขอบที่เรียงไว้ถูกแล้วตรงกับจุดกลางพร้อมกัน ${newly.length} ชิ้น`+(absA.length<4?' และเปิดช่องให้ขอบที่เหลือพอดี':'');if(newly.length>=2)tech.add('rel')}
      else if(m[0]==='D'&&relA.length===relB.length){t=`หมุนชั้นล่างเตรียมช่องว่างให้ขอบถัดไป ขอบที่อยู่ชั้นล่างหมุนตามกันไป ยังเรียงถูกเทียบกันอยู่ (ค่อยจัดให้ตรงจุดกลางตอนท้าย)`;tech.add('dprep')}
      else if(newly.length>=2){t=`ใส่ ${newly.map(en).join(' และ ')} เข้าที่พร้อมกันในท่าเดียว`;tech.add('two')}
      else if(newly.length===1){t=`ใส่ ${en(newly[0])} เข้าที่ ✓`;if(closer.length){t+=` และพา ${closer.map(en).join(', ')} เข้าใกล้ไปด้วย (ได้ 2 ต่อ)`;tech.add('two')}}
      else if(relNew.length){t=relB.length?`วาง ${relNew.map(en).join(', ')} ลงชั้นล่าง เรียงถูกเทียบกับขอบที่วางไว้แล้ว ยังไม่ต้องตรงจุดกลาง`:`วาง ${relNew.map(en).join(', ')} ลงชั้นล่าง (ขาวหันลง) ยังไม่ต้องตรงจุดกลาง`;tech.add('rel');if(relNew.length>=2)tech.add('two')}
      else if(closer.length){t=`พา ${closer.map(en).join(', ')} มาเตรียมไว้ในจุดที่ใส่ง่าย`;if(closer.length>=2){t+=' (ขยับ 2 ชิ้นในท่าเดียว)';tech.add('two')}}
      else t='จัดตำแหน่งเพื่อเตรียมท่าถัดไป';
      if(lost.length)t+=` (ยอมให้ ${lost.map(en).join(', ')} หลุดชั่วคราว เดี๋ยวกลับเข้าที่)`;
      const cnt=absA.length,rc=relA.length;
      t+=` · เข้าที่ ${cnt}/4`+(rc>cnt?` (เรียงถูกเทียบกัน ${rc}/4)`:'');
      notes.push(t);st=n});
    const TECH={two:'ท่าเดียวได้ 2 ต่อ (ขยับหรือใส่หลายชิ้นพร้อมกัน)',rel:'เรียงขอบให้ถูกเทียบกันเองก่อน แล้วค่อยหมุน D ทีเดียวตอนจบ',dprep:'ใช้ D หมุนชั้นล่างเตรียมช่อง แทนการพาขอบอ้อมไปหาช่อง'};
    return {where,oneByOne,greedy,total:moves.length,notes,tech:[...tech].map(k=>TECH[k])};
  }
  return {analyze};
})();
// ===== explain F2L pairs and last-layer stages move by move =====
const FX=(function(){
  const nz=p=>p.filter(v=>v!==0).length;
  const PART=STK.map((s,i)=>STK.map((t,j)=>j!==i&&t.p.join()===s.p.join()?j:-1).filter(j=>j>=0));
  const cubieOf=p=>STK.map((s,i)=>s.p.join()===p.join()?i:-1).filter(i=>i>=0);
  const home=(faces)=>{const p=[0,0,0];for(const f of faces){const n=STK.find(s=>s.f===f).n;for(let k=0;k<3;k++)if(n[k])p[k]=n[k]}return p};
  const SLOTS=[['F','R'],['R','B'],['B','L'],['L','F']];
  const slotIdx=(a,b)=>cubieOf(home(['D',a,b])).concat(cubieOf(home([a,b])));
  const crossIdx=['F','R','B','L'].flatMap(X=>cubieOf(home(['D',X])));
  const ok=(st,idx)=>idx.every(i=>st[i]===STK[i].f);
  const find=(st,cols)=>{for(let i=0;i<54;i++){if(st[i]!==cols[0])continue;const pc=PART[i].map(j=>st[j]);if(pc.length===cols.length-1&&cols.slice(1).every(c=>pc.includes(c)))return i}return -1};
  const slotName=(a,b)=>`ช่อง${colName(a)}-${colName(b)}`;
  const layerOf=i=>{const y=STK[i].p[1];return y>0?'U':y<0?'D':'E'};
  function slotAt(i){const p=STK[i].p;for(const [a,b] of SLOTS){const h=home([a,b]);if(h[0]===p[0]&&h[2]===p[2])return [a,b]}return null}
  function info(st,a,b){
    const ci=find(st,['D',a,b]),ei=find(st,[a,b]);
    const cp=STK[ci].p,ep=STK[ei].p;const adj=cp.reduce((s,v,k)=>s+Math.abs(v-ep[k]),0)===1;
    const face=(i,c)=>STK[[i,...PART[i]].find(j=>st[j]===c)].f;
    const paired=adj&&face(ci,a)===face(ei,a)&&face(ci,b)===face(ei,b);
    return {ci,ei,cUp:layerOf(ci)==='U',eUp:layerOf(ei)==='U',paired,whiteUp:STK[ci].f==='U',cSlot:layerOf(ci)==='D'?slotAt(ci):null,eSlot:layerOf(ei)==='E'?slotAt(ei):null};
  }
  function where(st,a,b){const f=info(st,a,b);const out=[];
    out.push('มุม: '+(f.cUp?(f.whiteUp?'อยู่ชั้นบน ขาวหันขึ้น':'อยู่ชั้นบน ขาวหันออกด้านข้าง'):f.cSlot?(f.cSlot[0]===a&&f.cSlot[1]===b?'อยู่ในช่องของตัวเองแล้ว'+(STK[f.ci].f==='D'?'':' แต่บิดอยู่'):`ติดอยู่ใน${slotName(...f.cSlot)}`):'-'));
    out.push('ขอบ: '+(f.eUp?'อยู่ชั้นบน':f.eSlot?(f.eSlot[0]===a&&f.eSlot[1]===b?'อยู่ในช่องของตัวเองแล้ว'+(st[f.ei]===STK[f.ei].f?'':' แต่กลับด้าน'):`ติดอยู่ใน${slotName(...f.eSlot)}`):'-'));
    if(f.paired)out.push('มุมกับขอบประกบเป็นคู่อยู่แล้ว');return out}
  function f2l(start,moves,a,b){
    const mine=slotIdx(a,b);const others=SLOTS.filter(([x,y])=>!(x===a&&y===b)&&ok(start,slotIdx(x,y)));
    const notes=[];let st=start;
    moves.forEach((m,k)=>{const n=applyMove(st,m);const left=moves.length-k-1;
      const A=info(st,a,b),B=info(n,a,b);
      const brokeB=[...others.filter(([x,y])=>!ok(st,slotIdx(x,y))).map(s=>slotName(...s)),...(ok(st,crossIdx)?[]:['กากบาท'])];
      const brokeA=[...others.filter(([x,y])=>!ok(n,slotIdx(x,y))).map(s=>slotName(...s)),...(ok(n,crossIdx)?[]:['กากบาท'])];
      const fixed=brokeB.filter(x=>!brokeA.includes(x)),broke=brokeA.filter(x=>!brokeB.includes(x));
      let t;
      if(ok(n,mine)&&!brokeA.length)t=`ใส่คู่ลง${slotName(a,b)} ✓ เสร็จคู่นี้`;
      else if(ok(n,mine))t=`คู่นี้เข้า${slotName(a,b)}แล้ว เหลือเอาชิ้นที่ยกขึ้นมากลับลงไป`;
      else if(B.paired&&!A.paired)t='ประกบมุมกับขอบเป็นคู่แล้ว (สีด้านข้างตรงกัน) พร้อมใส่';
      else if(A.paired&&!B.paired&&B.cUp&&B.eUp)t='แยกคู่ออกจากกันก่อน เพราะประกบผิดด้าน ต้องจัดใหม่';
      else if((!A.cUp&&B.cUp)||(!A.eUp&&B.eUp))t=`ดึง${!A.cUp&&B.cUp&&!A.eUp&&B.eUp?'มุมและขอบ':!A.cUp&&B.cUp?'มุม':'ขอบ'}ออกจากช่องขึ้นมาชั้นบน จะได้จับคู่ได้`;
      else if(m[0]==='U')t=B.paired?`หมุนชั้นบนพาคู่ไปรอเหนือ${slotName(a,b)}`:'หมุนชั้นบนจัดมุมกับขอบให้อยู่ในตำแหน่งที่จะประกบกันได้';
      else if(broke.length)t=`ยก${slotName(a,b)}ขึ้นมาชั่วคราวเพื่อรับชิ้น`;
      else t='จัดตำแหน่งเตรียมจับคู่';
      if(broke.length)t+=` (${broke.join(', ')} หลุดชั่วคราว เดี๋ยวกลับ)`;
      if(fixed.length)t+=` · ${fixed.join(', ')} กลับเข้าที่แล้ว`;
      if(left)t+=` · อีก ${left} ท่า`;
      notes.push(t);st=n});
    return {where:where(start,a,b),notes};
  }
  const TRIG=[["R U R' U'",'เซ็กซี่มูฟ (R U R\' U\')'],["U R U' R'",'เซ็กซี่มูฟกลับด้าน'],["R' F R F'",'สเลดจ์แฮมเมอร์ (R\' F R F\')'],["F R' F' R",'สเลดจ์กลับด้าน'],["R U R' U R U2 R'",'ซูน (Sune)'],["R U2 R' U' R U' R'",'แอนตี้ซูน'],["L' U' L U",'เซ็กซี่มูฟฝั่งซ้าย']];
  function ll(stage){ // notes for an OLL/PLL stage: pre (AUF) + alg + post
    const pre=tokens(stage.pre||''),alg=tokens(stage.alg||''),post=tokens(stage.post||'');const kind=stage.kind==='oll'?`OLL #${stage.n}`:`PLL ${stage.n}-perm`;
    const trig=alg.map(()=>null);
    for(const [seq,name] of TRIG){const s=seq.split(' ');for(let i=0;i+s.length<=alg.length;i++)if(s.every((x,j)=>alg[i+j]===x)&&trig.slice(i,i+s.length).every(v=>!v))for(let j=0;j<s.length;j++)trig[i+j]=`${name} ${j+1}/${s.length}`}
    return [...pre.map(()=>`หมุนชั้นบนให้เคสตรงกับภาพสูตร (เรียกว่า AUF) ยังไม่เริ่มสูตร`),
      ...alg.map((m,i)=>`สูตร ${kind} ท่าที่ ${i+1}/${alg.length}`+(trig[i]?` · ช่วงนี้คือ ${trig[i]}`:'')+(i===alg.length-1?(stage.kind==='oll'?' ✓ หน้าบนเป็นสีเดียวกันแล้ว':post.length?' · เหลือหมุนปิดท้าย':' ✓ เสร็จ!'):'')),
      ...post.map(()=>'หมุนชั้นบนปิดท้ายให้ตรงกับด้านข้าง ✓ เสร็จ!')];
  }
  return {f2l,ll};
})();
