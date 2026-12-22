// Checks every algorithm (built in and spare) against its case, and that brackets never change the moves: node tools/checkalgs.js
const fs=require('fs'),S=__dirname+'/../src/';
const c=['core','algs'].map(f=>fs.readFileSync(S+f+'.js','utf8').replace(/if\(typeof module[^\n]*\n?/g,'')).join('\n')+'\nconst mv=x=>x,safeLoad=()=>null,colName=f=>f,window={};\n'+fs.readFileSync(S+'algbook.js','utf8');
new Function(c+`let n=0,bad=0;const no=m=>{bad++;console.log('FAIL',m)};
for(const id in ALG_DEF)for(const [a] of algOptions(id)){n++;if(LLKEY(a)!==id)no(id+': '+a+' solves '+LLKEY(a));
  if(tokGroups(a).flatMap(x=>x[0]).join(' ')!==tokens(a).join(' '))no('brackets '+a);const r=readAlg(a);if(r.id!==id)no('typed '+a)}
F2L.forEach(([g,a],i)=>{n++;if(tokGroups(a,TRIG_F2L).flatMap(x=>x[0]).join(' ')!==tokens(a).join(' '))no('F2L brackets '+(i+1));if(!tokGroups(a,TRIG_F2L).some(x=>x[1]))no('F2L no brackets '+(i+1))});
for(const [t,w] of [["y2 RUR’U'R'FRF' U2",'o33'],["(R U R' U') (R' F R F')",'o33'],["Rw U R' U' Rw' F R F'",'o24'],["R U",null],["R U R' U' R U R' U' R U R' U' R U R' U' R U R' U' R U R' U'",'done']]){n++;const r=readAlg(t);if(r.id!==w)no(t+' -> '+JSON.stringify(r))}
for(const t of ['hello','R U (R','R)U(','','((R)','U2']){n++;if(!readAlg(t).err)no('accepted '+t)}
console.log(n+' checks, '+bad+' failed');process.exitCode=bad?1:0`)();
