(function(){
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('section h2,.card,.band,.hero>div').forEach((el,i)=>{el.classList.add('reveal');el.style.transitionDelay=(i%4)*80+'ms';io.observe(el)});
const bar=document.getElementById('bar');
addEventListener('scroll',()=>{const h=document.documentElement;bar.style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+'%'});
const glow=document.getElementById('glow');
addEventListener('mousemove',e=>{glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px'});
document.querySelectorAll('.card').forEach(c=>{
c.addEventListener('mousemove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(700px) rotateY(${x*8}deg) rotateX(${-y*8}deg) translateY(-4px)`});
c.addEventListener('mouseleave',()=>c.style.transform='')});
const tw=document.getElementById('type');
if(tw){const words={en:['Statistics student','Data analyst','R & Python','Power BI dashboards'],fa:['دانشجوی آمار','تحلیلگر داده','R و پایتون','داشبورد Power BI']};
let w=0,i=0,del=false;
(function tick(){const list=words[document.getElementById('root').lang==='fa'?'fa':'en'];const s=list[w%list.length];
tw.textContent=s.slice(0,i);
if(!del&&i===s.length){del=true;return setTimeout(tick,1400)}
if(del&&i===0){del=false;w++}
i+=del?-1:1;setTimeout(tick,del?40:85)})()}
})();
