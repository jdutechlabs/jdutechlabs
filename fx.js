(()=>{
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const g=document.body.appendChild(document.createElement('div'));g.className='glow';
 addEventListener('pointermove',e=>{g.style.transform=`translate(${e.clientX}px,${e.clientY}px)`});
 document.querySelectorAll('.capability-card,.pricing-card,.demo-tile,.writing-card,.hero-visual,.orbit-panel').forEach(el=>{
  el.addEventListener('pointermove',e=>{const b=el.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;el.style.transform=`perspective(800px) rotateX(${-y*9}deg) rotateY(${x*9}deg) translateY(-4px)`});
  el.addEventListener('pointerleave',()=>el.style.transform='')})}
})();
