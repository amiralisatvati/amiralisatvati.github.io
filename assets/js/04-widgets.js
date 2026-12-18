(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),1800)};
/* preloader */
let p=0;const iv=setInterval(()=>{p=Math.min(100,p+Math.random()*22);$('#prebar').style.setProperty('--w',p+'%');$('#pret').textContent=Math.floor(p)+'%';if(p>=100){clearInterval(iv);setTimeout(()=>$('#pre').classList.add('done'),200)}},120);
/* marquee */
const sk=['R','Python','Power BI','Regression','Monte Carlo','Data Mining','Shiny','scikit-learn','igraph','Survival Analysis','Excel','Git'];
$('#mq').innerHTML=[...sk,...sk].map(s=>`<span>${s}</span>`).join('');
/* cursor ring */
const ring=$('#ring');addEventListener('mousemove',e=>{ring.style.left=e.clientX+'px';ring.style.top=e.clientY+'px'});
document.addEventListener('mouseover',e=>{ring.classList.toggle('big',!!e.target.closest('a,button,.card,.chip'))});
/* particle network */
const cv=$('#net'),cx=cv.getContext('2d');let pts=[],mx=-999,my=-999;
function rs(){cv.width=innerWidth;cv.height=innerHeight;pts=Array.from({length:Math.min(70,innerWidth/18)},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,vx:(Math.random()-.5)*.5,vy:(Math.random()-.5)*.5}))}
rs();addEventListener('resize',rs);addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY});
const accent=()=>getComputedStyle(document.documentElement).getPropertyValue('--acc').trim()||'#e4572e';
(function draw(){cx.clearRect(0,0,cv.width,cv.height);const c=accent();
pts.forEach((a,i)=>{a.x+=a.vx;a.y+=a.vy;if(a.x<0||a.x>cv.width)a.vx*=-1;if(a.y<0||a.y>cv.height)a.vy*=-1;
cx.fillStyle=c;cx.beginPath();cx.arc(a.x,a.y,2,0,7);cx.fill();
for(let j=i+1;j<pts.length;j++){const b=pts[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<130){cx.strokeStyle=c;cx.globalAlpha=1-d/130;cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(b.x,b.y);cx.stroke();cx.globalAlpha=1}}
const dm=Math.hypot(a.x-mx,a.y-my);if(dm<160){cx.strokeStyle=c;cx.globalAlpha=1-dm/160;cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(mx,my);cx.stroke();cx.globalAlpha=1}});
requestAnimationFrame(draw)})();
/* accent swatches */
const saved=localStorage.acc;if(saved)document.documentElement.style.setProperty('--acc',saved);
$$('.swatches button').forEach(b=>b.onclick=()=>{document.documentElement.style.setProperty('--acc',b.dataset.c);localStorage.acc=b.dataset.c;toast('Accent changed')});
/* magnetic buttons */
$$('.btn').forEach(b=>{b.addEventListener('mousemove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.28}px)`});b.addEventListener('mouseleave',()=>b.style.transform='')});
/* scramble name */
const nm=document.querySelector('.hero h1 em');if(nm){const o=nm.textContent,ch='ABCDEFGHIJKLMNOPQRSTUVWXYZ';nm.addEventListener('mouseenter',()=>{let k=0;const t=setInterval(()=>{nm.textContent=o.split('').map((c,i)=>c===' '?' ':i<k?c:ch[Math.floor(Math.random()*26)]).join('');if(++k>o.length){nm.textContent=o;clearInterval(t)}},45)})}
/* scroll spy + top */
const secs=$$('section[id]'),links=$$('nav ul a[href^="#"]'),top=$('#top');
addEventListener('scroll',()=>{top.classList.toggle('vis',scrollY>500);let cur='';secs.forEach(s=>{if(scrollY>=s.offsetTop-140)cur=s.id});links.forEach(a=>a.classList.toggle('act',a.getAttribute('href')==='#'+cur))});
top.onclick=()=>scrollTo({top:0,behavior:'smooth'});
/* greeting, clock, visits */
const h=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Tehran'})).getHours();
$('#greet').textContent=h<5?'Night owl mode 🦉':h<12?'Good morning ☀️':h<18?'Good afternoon 🌤️':'Good evening 🌙';
const clk=()=>$('#clock').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Tehran',hour:'2-digit',minute:'2-digit',second:'2-digit'});clk();setInterval(clk,1000);
const v=(+localStorage.visits||0)+1;localStorage.visits=v;$('#visits').textContent=v;
/* GitHub live */
fetch('https://api.github.com/users/amiralisatvati/repos?sort=updated&per_page=30').then(r=>r.json()).then(rs=>{
$('#rc').textContent=rs.filter(r=>!r.fork).length;rs=rs.filter(r=>!r.fork&&r.name!=='amiralisatvati.github.io'&&r.name!=='documents-private').slice(0,9);
const langs=[...new Set(rs.map(r=>r.language).filter(Boolean))];
$('#chips').innerHTML=['All',...langs].map((l,i)=>`<button class="chip ${i?'':'on'}" data-l="${l}">${l}</button>`).join('');
$('#repos').innerHTML=rs.map(r=>`<div class="card" data-l="${r.language||''}"><h3><a href="${r.html_url}" target="_blank" rel="noopener">${r.name}</a></h3><p>${r.description||'No description yet.'}</p>${r.language?`<span class="tag">${r.language}</span>`:''}<div class="meta"><span>★ ${r.stargazers_count}</span><span>⑂ ${r.forks_count}</span><span>${new Date(r.pushed_at).toLocaleDateString('en-GB')}</span></div></div>`).join('')||'<div class="card"><p>No public repositories to show.</p></div>';
$$('.chip').forEach(c=>c.onclick=()=>{$$('.chip').forEach(x=>x.classList.remove('on'));c.classList.add('on');$$('#repos .card').forEach(k=>k.classList.toggle('hide',c.dataset.l!=='All'&&k.dataset.l!==c.dataset.l))});
}).catch(()=>{$('#repos').innerHTML='<div class="card"><p>GitHub is not reachable right now. <a href="https://github.com/amiralisatvati">Open profile →</a></p></div>'});
/* terminal */
const out=$('#tout'),cmds={
help:()=>'Commands: whoami, skills, projects, education, contact, github, donate, theme, cat, clear',
whoami:()=>'Amir Ali Satvati — Statistics student & data analyst, Mashhad.',
skills:()=>'R, Python, Power BI, Excel, regression, simulation, data mining, survival analysis.',
projects:()=>'1) R: image/text/network analysis  2) 40+ university R scripts  3) Power BI dashboard  4) ML notebooks  5) CBA/Forage task',
education:()=>'B.Sc. Statistics, Ferdowsi University of Mashhad (8th semester).',
contact:()=>'amirali.satvati@gmail.com | linkedin.com/in/amirali-satvati',
github:()=>{open('https://github.com/amiralisatvati');return 'Opening GitHub…'},
donate:()=>{open('https://www.coffeebede.com/amiralisatvati');return 'Thank you ☕'},
theme:()=>{$('#theme').click();return 'Theme toggled.'},
cat:()=>' /\\_/\\\n( o.o )  meow!\n > ^ <',
clear:()=>{out.innerHTML='';return ''}};
$('#tf').onsubmit=e=>{e.preventDefault();const c=$('#ti').value.trim().toLowerCase();$('#ti').value='';if(!c)return;
const r=cmds[c]?cmds[c]():`command not found: ${c}`;if(c!=='clear')out.innerHTML+=`\n<span class="c">$ ${c}</span>\n${r}`;out.scrollTop=out.scrollHeight};
/* command palette */
const acts=[['Go to Projects',()=>location.hash='#projects'],['Go to Live GitHub',()=>location.hash='#live'],['Go to Terminal',()=>location.hash='#terminal'],['Open Certificates',()=>location.href='/certificates.html'],['Open GitHub profile',()=>open('https://github.com/amiralisatvati')],['Open LinkedIn',()=>open('https://linkedin.com/in/amirali-satvati')],['Buy me a coffee ☕',()=>open('https://www.coffeebede.com/amiralisatvati')],['Copy email',()=>{navigator.clipboard&&navigator.clipboard.writeText('amirali.satvati@gmail.com');toast('Email copied')}],['Toggle theme',()=>$('#theme').click()],['Switch language',()=>$('#lang').click()]];
const pal=$('#pal'),pin=$('#pin'),pl=$('#plist');let sel=0,cur=acts;
function rl(){pl.innerHTML=cur.map((a,i)=>`<li class="${i===sel?'sel':''}" data-i="${i}">${a[0]}</li>`).join('');$$('#plist li').forEach(li=>li.onclick=()=>run(+li.dataset.i))}
function run(i){const a=cur[i];if(a){pal.classList.remove('open');a[1]()}}
function openPal(){pal.classList.add('open');pin.value='';cur=acts;sel=0;rl();pin.focus()}
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&(e.code==='KeyK'||e.key.toLowerCase()==='k')){e.preventDefault();openPal()}else if(e.key==='Escape')pal.classList.remove('open')});
pal.onclick=e=>{if(e.target===pal)pal.classList.remove('open')};
pin.oninput=()=>{cur=acts.filter(a=>a[0].toLowerCase().includes(pin.value.toLowerCase()));sel=0;rl()};
pin.onkeydown=e=>{if(e.key==='ArrowDown'){sel=Math.min(cur.length-1,sel+1);rl()}else if(e.key==='ArrowUp'){sel=Math.max(0,sel-1);rl()}else if(e.key==='Enter')run(sel)};
const nb=document.querySelector('nav .wrap>div:last-child');const kb=document.createElement('button');kb.className='btn';kb.innerHTML='<span class="kbd">Ctrl K</span>';kb.onclick=openPal;nb.prepend(kb);
})();
