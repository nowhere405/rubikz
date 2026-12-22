{
// ===== Anonymous usage counts (GoatCounter: no cookies, no personal data) =====
// Counts which tabs get opened (once per tab per visit) and a few actions. Set RK_STATS=false to switch off.
// Opening the site once with #toggle-goatcounter at the end of the URL stops counting your own visits on that browser.
const RK_STATS=true,GC='https://nowhere.goatcounter.com/count';
if(RK_STATS&&/^https?:$/.test(location.protocol)&&!/^(localhost|127\.|192\.168\.)/.test(location.hostname)){
  window.goatcounter={no_onload:true};
  const s=document.createElement('script');s.async=true;s.dataset.goatcounter=GC;s.src='https://gc.zgo.at/count.js';document.head.appendChild(s);
  const q=[];let tries=0;
  const send=(path,title,event)=>{const gc=window.goatcounter;if(gc&&gc.count){try{gc.count({path,title,event})}catch(e){}return true}return false};
  const flush=()=>{while(q.length&&send(...q[0]))q.shift();if(q.length&&++tries<40)setTimeout(flush,500)};
  const count=(path,title,event=false)=>{q.push([path,title,event]);flush()};
  const seen=new Set();
  const tab=t=>{if(!t||seen.has(t))return;seen.add(t);count('/'+t,document.querySelector(`nav .tab[data-t="${t}"] .lg`)?.textContent||t)};
  document.querySelectorAll('nav .tab').forEach(b=>b.addEventListener('click',()=>tab(b.dataset.t)));
  setTimeout(()=>tab(document.querySelector('nav .tab[aria-selected="true"]')?.dataset.t||'home'),300);
  // someone who practised here on an earlier day came back (read from this browser's own practice days)
  {const d=new Date(),t=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,ds=safeLoad('rk_days');if(Array.isArray(ds)&&ds.some(x=>x<t))count('came-back','กลับมาใช้อีกในวันอื่น',true)}
  window.rkCount=(name,title)=>count(name,title||name,true);
  const o=window.rkTimeAdded;window.rkTimeAdded=l=>{count('timer-solve','จับเวลาเสร็จ 1 ลูก',true);o?.(l)};
}else window.rkCount=()=>{};
}
