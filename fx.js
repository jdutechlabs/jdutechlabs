(()=>{
const z=Intl.DateTimeFormat().resolvedOptions().timeZone||'';
const M={'Africa/Lagos':'NGN','Africa/Accra':'GHS','Africa/Nairobi':'KES','Africa/Johannesburg':'ZAR','Asia/Kolkata':'INR','Asia/Calcutta':'INR','Europe/London':'GBP','Asia/Dubai':'AED','America/Toronto':'CAD','America/Vancouver':'CAD'};
const c=M[z]||(z.startsWith('Australia/')?'AUD':/^Europe\/(Paris|Berlin|Madrid|Rome|Amsterdam|Brussels|Vienna|Dublin|Lisbon)$/.test(z)?'EUR':'USD');
const els=document.querySelectorAll('[data-usd]'),note=document.querySelector('[data-rate]');
const fmt=(v,k)=>new Intl.NumberFormat('en',{style:'currency',currency:k,currencyDisplay:'narrowSymbol',maximumFractionDigits:0}).format(v);
if(c!=='NGN'){els.forEach(e=>e.textContent=fmt(+e.dataset.usd,'USD'));
 if(c!=='USD'&&els.length)fetch('https://open.er-api.com/v6/latest/USD').then(r=>r.json()).then(d=>{const x=d.rates[c];if(!x)return;els.forEach(e=>e.textContent='≈ '+fmt(e.dataset.usd*x,c));
 if(note)note.innerHTML='Converted prices are approximate. <a href="https://www.exchangerate-api.com">Rates by Exchange Rate API</a>'}).catch(()=>{});}
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const g=document.body.appendChild(document.createElement('div'));g.className='glow';
 addEventListener('pointermove',e=>{g.style.transform=`translate(${e.clientX}px,${e.clientY}px)`});
 document.querySelectorAll('.capability-card,.pricing-card,.demo-tile,.writing-card,.hero-visual,.orbit-panel').forEach(el=>{
  el.addEventListener('pointermove',e=>{const b=el.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;el.style.transform=`perspective(800px) rotateX(${-y*9}deg) rotateY(${x*9}deg) translateY(-4px)`});
  el.addEventListener('pointerleave',()=>el.style.transform='')})}
})();