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
