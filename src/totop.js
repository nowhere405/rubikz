// ===== floating "back to top" button: shows after scrolling down, hidden while the timer runs =====
{
const b=$('toTop');
// panels that stay on screen beside the page (formula tab etc.) have their own controls: keep the button left of them
const place=()=>{const W=document.documentElement.clientWidth;let x=W;
  if(W>820)for(const s of document.querySelectorAll('section.on .side,section.on .sidecol>.card')){const r=s.getBoundingClientRect();if(r.width&&r.left>W/4&&getComputedStyle(s).position==='sticky')x=Math.min(x,r.left)}
  b.style.right=x<W?W-x+20+'px':''};
const upd=()=>{const on=scrollY>300;if(on&&!b.classList.contains('on'))place();b.classList.toggle('on',on)};
addEventListener('scroll',upd,{passive:true});
addEventListener('resize',()=>{place();upd()});
document.querySelector('nav').addEventListener('click',()=>setTimeout(()=>{place();upd()}));
// blur: Space is the "next move" / timer key, it must not press this button again
b.addEventListener('click',()=>{b.blur();scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
}
