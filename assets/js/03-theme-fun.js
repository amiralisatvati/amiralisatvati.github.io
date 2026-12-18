(function(){
const cat=document.getElementById('cat'),flip=document.getElementById('flip'),bub=document.getElementById('bubble');
let x=40,tx=40,y=0,vy=0,dir=1,lastMove=Date.now(),jumping=false,lastPaw=0;
const W=()=>innerWidth-90;
addEventListener('mousemove',e=>{tx=Math.max(0,Math.min(W(),e.clientX-42));lastMove=Date.now();if(cat.classList.contains('sleep'))cat.classList.remove('sleep')});
addEventListener('touchstart',e=>{tx=Math.max(0,Math.min(W(),e.touches[0].clientX-42));lastMove=Date.now();cat.classList.remove('sleep')},{passive:true});
function jump(h){if(jumping)return;jumping=true;vy=h;cat.classList.add('jump');setTimeout(()=>cat.classList.remove('jump'),600)}
function say(t){bub.textContent=t;bub.classList.add('show');setTimeout(()=>bub.classList.remove('show'),1300)}
cat.addEventListener('click',()=>{jump(15);say(['meow!','purr~','hire Amir!','mrrp?'][Math.floor(Math.random()*4)])});
let prevTx=tx;
(function loop(){
const d=tx-x,ad=Math.abs(d);
if(ad>6){dir=d>0?1:-1;x+=dir*Math.min(ad*.06+2,7);cat.classList.add('walk');
 if(ad>260&&!jumping)jump(17);
 if(Math.random()<.012&&!jumping)jump(12);
 if(Date.now()-lastPaw>260&&!jumping){lastPaw=Date.now();const p=document.createElement('div');p.className='paw';p.style.left=(x+40)+'px';p.style.top=(innerHeight-6)+'px';document.body.appendChild(p);setTimeout(()=>p.remove(),1800)}
}else cat.classList.remove('walk');
if(jumping){y+=vy;vy-=1.1;if(y<=0){y=0;vy=0;jumping=false}}
cat.style.transform=`translate(${x-40}px,${-y}px)`;
flip.style.transform=`scaleX(${dir})`;flip.style.transformOrigin='42px 31px';
if(Date.now()-lastMove>6000&&ad<=6)cat.classList.add('sleep');
requestAnimationFrame(loop)})();
const tb=document.getElementById('theme');
if(localStorage.theme==='dark'){document.body.classList.add('dark');tb.innerHTML='&#9728;&#65039;'}
tb.onclick=()=>{const d=document.body.classList.toggle('dark');localStorage.theme=d?'dark':'light';tb.innerHTML=d?'&#9728;&#65039;':'&#127769;';say(d?'night mode':'day mode')};
function confetti(cx,cy){const c=['#e4572e','#f2a65a','#1f6f78','#ffdd00','#a78bfa'];
for(let i=0;i<36;i++){const e=document.createElement('div');e.className='confetti';e.style.left=cx+'px';e.style.top=cy+'px';e.style.background=c[i%5];
e.style.setProperty('--dx',(Math.random()*360-180)+'px');e.style.setProperty('--dy',(Math.random()*-260-40)+'px');e.style.setProperty('--r',(Math.random()*720)+'deg');
document.body.appendChild(e);setTimeout(()=>e.remove(),1500)}}
document.querySelectorAll('a[href*="coffeebede"]').forEach(a=>a.addEventListener('click',e=>{const r=a.getBoundingClientRect();confetti(r.left+r.width/2,r.top+r.height/2)}));
let seq=[],code='ArrowUp,ArrowUp,ArrowDown,ArrowDown';
addEventListener('keydown',e=>{seq.push(e.key);seq=seq.slice(-4);if(seq.join()===code){confetti(innerWidth/2,innerHeight/2);say('cat party!');jump(20)}});
})();
