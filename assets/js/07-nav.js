(function(){
const b=document.getElementById('burger'),m=document.getElementById('mmenu');
if(b){b.onclick=()=>m.classList.toggle('open');m.querySelectorAll('a').forEach(a=>a.onclick=()=>m.classList.remove('open'))}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const t=+e.target.dataset.t;let n=0;const st=Math.max(1,Math.round(t/30));const iv=setInterval(()=>{n=Math.min(t,n+st);e.target.textContent=n;if(n>=t)clearInterval(iv)},35)}));
document.querySelectorAll('.c2').forEach(e=>io.observe(e));
})();
