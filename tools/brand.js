// Draws og.png (link preview, 1200x630) and icons/*.png with Playwright: node tools/brand.js (after build.py)
const {chromium}=require('playwright'),path=require('path'),root=path.dirname(__dirname);
const COL=['#ffd500','#ff5a1f','#13a05b','#1f6bff','#ffffff','#ffd500','#e02424','#13a05b','#ff5a1f']; // same 9 stickers as the header logo
// fill = share of the canvas the sticker grid takes; round = rounded transparent corners (off where the phone cuts its own shape)
const logo=(px,fill,round)=>{const g=px*fill,gap=g*.05,c=(g-2*gap)/3;
  return `<div style="width:${px}px;height:${px}px;display:grid;place-items:center;background:#0b1220;border-radius:${round?px*.2:0}px"><div style="display:grid;grid-template-columns:repeat(3,${c}px);gap:${gap}px">${COL.map(k=>`<i style="height:${c}px;border-radius:${c*.16}px;background:${k}"></i>`).join('')}</div></div>`};
(async()=>{const b=await chromium.launch();
  for(const [f,px,fill,round] of [['icon-192',192,.7,1],['icon-512',512,.7,1],['icon-maskable-512',512,.52,0],['apple-touch-icon',180,.66,0]]){
    const p=await b.newPage({viewport:{width:px,height:px}});await p.setContent(`<body style="margin:0">${logo(px,fill,round)}`);
    await p.screenshot({path:`${root}/icons/${f}.png`,omitBackground:true});await p.close()}
  // the cube in the preview is the app's own 3D player showing a scramble
  const a=await b.newPage({viewport:{width:1000,height:1100},deviceScaleFactor:2});await a.goto('file://'+root+'/index.html');
  await a.evaluate(()=>rkSolveScramble("R U R' F2 D L' B U2 R F' L D2"));await a.waitForTimeout(500);
  const cube=await a.evaluate(()=>document.getElementById('cv').toDataURL());
  const p=await b.newPage({viewport:{width:1200,height:630}});
  await p.setContent(`<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@500;600&family=Prompt:wght@800&display=swap" rel="stylesheet">
<body style="margin:0;width:1200px;height:630px;box-sizing:border-box;padding:0 40px 0 80px;display:flex;align-items:center;justify-content:space-between;color:#e6edf7;background:radial-gradient(circle at 78% 50%,#1d3a45,#0b1220 60%);font-family:'IBM Plex Sans Thai'">
<div><div style="display:flex;align-items:center;gap:22px;font:800 84px/1.1 Prompt">${logo(92,.8,1)}Rubikz</div>
<div style="font-size:44px;font-weight:600;line-height:1.4;margin-top:30px">สแกนรูบิคด้วยกล้อง<br>แล้วดูวิธีแก้<span style="color:#3ddc84">ทีละท่า</span></div>
<div style="font-size:29px;font-weight:500;color:#a3b1c6;margin-top:20px">ฝึกสูตร F2L, OLL, PLL และจับเวลา</div></div>
<img src="${cube}" style="width:560px;height:560px;object-fit:contain">`,{waitUntil:'networkidle'});
  await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:root+'/og.png'});await b.close()})();
