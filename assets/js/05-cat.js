(function(){
const $=s=>document.querySelector(s);
const SK=[{n:'orange',a:'#e4572e',b:'#c8431d',c:'#f2a65a'},{n:'black',a:'#2b2b33',b:'#18181d',c:'#6a6a78'},{n:'gray',a:'#8d96a3',b:'#6c7380',c:'#c9ced6'},{n:'white',a:'#f6f1ea',b:'#d9d0c3',c:'#ffffff'},{n:'cream',a:'#e6c9a0',b:'#a67c52',c:'#f6e7d0'}];
const storage={get(key){try{return localStorage.getItem(key)}catch{return null}},set(key,value){try{localStorage.setItem(key,value)}catch{}}};
const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let skin=Number(storage.get('catSkin'))||0,sound=storage.get('catSnd')!=='off';
const LINES={"en": {"idle": ["I run on R and caffeine ☕", "p-value < 0.05? Treat!", "Mean, median, mode… and fish", "404: Fish not found", "Amir's code compiles. Mostly.", "Normally distributed naps", "Hire Amir. I'll purr-sonally thank you", "I only do paws-itive correlations", "Regression to the meow-n", "Outliers get extra fish", "Statistically, I'm always right", "Meow-te Carlo simulation, anyone?"], "eat": ["Om nom nom 🐟", "Significant snack found!", "Fish: 1, Hunger: 0", "Best dataset ever", "More fish = higher R² 📈", "Delicious. 5 stars ★★★★★"], "perch": ["hop!", "Nice view from this card 👀", "King of the DOM 👑", "Sitting on a statistically significant spot", "Don't mind me, just a cat in the HTML"], "wake": ["I wasn't sleeping, I was cross-validating", "*yawn* where's my fish?", "Back from the null hypothesis zone", "Five more minutes… (n = 5)"], "pet": ["purrrr~", "Right there. That's the sweet spot.", "Careful, I'm an outlier in affection", "Do it again, p = 0.01"], "jump": ["wheee!", "Parkour!", "Jump outlier!", "Nine lives, n = 1"], "full": ["Too much fish! Overfitting 🐟", "I can't eat any more!"], "skin": ["New coat, same cat", "Fresh fur, who dis?", "Colour changed (p < .05)"]}, "fa": {"idle": ["با R و کافئین کار می‌کنم ☕", "p-value کمتر از ۰٫۰۵؟ ماهی بده!", "میانگین، میانه، مد… و ماهی", "خطای ۴۰۴: ماهی پیدا نشد", "کد امیرعلی کامپایل می‌شه. تقریباً همیشه!", "چرت‌های نرمال‌توزیع‌شده", "امیرعلی رو استخدام کن، من شخصاً میو می‌گم", "فقط همبستگی مثبت قبول دارم", "رگرسیون به سمت میو‌ن 😹", "داده‌های پرت ماهی اضافه می‌گیرن", "از نظر آماری همیشه حق با منه", "شبیه‌سازی مونت‌میو‌کارلو می‌خوای؟"], "eat": ["نوش جان! 🐟", "لقمه معنادار پیدا شد!", "ماهی ۱، گرسنگی ۰", "بهترین دیتاست عمرم", "ماهی بیشتر = R² بالاتر 📈", "خوشمزه بود، ۵ ستاره ★★★★★"], "perch": ["می‌پرم!", "از این کارت منظره‌اش حرف نداره 👀", "پادشاه DOM 👑", "نشستم روی یه نقطه معنادار", "به من توجه نکن، فقط یه گربه تو HTMLم"], "wake": ["نخوابیده بودم، اعتبارسنجی متقابل می‌کردم", "*خمیازه* ماهی من کو؟", "از منطقه فرض صفر برگشتم", "پنج دقیقه دیگه… (n = 5)"], "pet": ["پررررر~", "همونجا! نقطه عالیه", "حواست باشه، من داده پرتِ محبتم", "دوباره بکن، p = 0.01"], "jump": ["ویییی!", "پارکور!", "پرش پرت!", "نه جون دارم، n = 1"], "full": ["ماهی زیاد شد! بیش‌برازش 🐟", "دیگه جا ندارم!"], "skin": ["کت جدید، همون گربه", "خز تازه، شما؟", "رنگ عوض شد (p < .05)"]}};
const lang=()=>document.getElementById('root').lang==='fa'?'fa':'en';
const G={mx:innerWidth/2,my:innerHeight-80,last:Date.now(),fish:[],laser:null,tx:200};
function svg(){return `<svg width="130" height="96" viewBox="0 0 84 62"><g class="flip"><g class="bodyg">
<path class="tail" d="M10 36 C-4 30 -2 12 8 14" fill="none" stroke="var(--c1)" stroke-width="6" stroke-linecap="round"/>
<g class="legs"><rect class="leg l1" x="18" y="40" width="7" height="18" rx="3.5" fill="var(--c2)"/><rect class="leg l2" x="28" y="40" width="7" height="18" rx="3.5" fill="var(--c1)"/><rect class="leg l3" x="50" y="40" width="7" height="18" rx="3.5" fill="var(--c2)"/><rect class="leg l4" x="60" y="40" width="7" height="18" rx="3.5" fill="var(--c1)"/></g>
<ellipse cx="38" cy="36" rx="30" ry="15" fill="var(--c1)"/><ellipse cx="38" cy="43" rx="18" ry="7" fill="var(--c3)" opacity=".7"/>
<path d="M26 24 q4 6 0 12 M38 22 q4 7 0 14 M50 24 q4 6 0 12" stroke="var(--c2)" stroke-width="3" fill="none" stroke-linecap="round"/>
<g class="head"><circle cx="68" cy="26" r="13" fill="var(--c1)"/><path d="M58 17 L58 5 L68 13Z M72 13 L80 5 L80 18Z" fill="var(--c1)"/><path d="M60 14 L60 9 L65 13Z M75 13 L78 9 L78 16Z" fill="var(--c3)"/>
<g class="eyeo"><circle cx="64" cy="25" r="3.4" fill="#fff"/><circle cx="74" cy="25" r="3.4" fill="#fff"/><g class="pup"><circle cx="64.4" cy="25" r="1.9" fill="#1c1917"/><circle cx="74.4" cy="25" r="1.9" fill="#1c1917"/></g></g>
<g class="eyec"><path d="M61.5 25 h5 M71.5 25 h5" stroke="#1c1917" stroke-width="2" stroke-linecap="round"/></g>
<path d="M67 29 l2 2 l2 -2Z" fill="#e0788a"/><path d="M59 30 h-8 M59 33 h-7 M79 30 h8 M79 33 h7" stroke="#1c1917" stroke-width=".7" opacity=".7"/></g>
</g></g><text class="zz" x="62" y="2">z</text><text class="zz" x="72" y="-8" style="animation-delay:.6s">Z</text></svg>`}
function heart(x,y,e){const h=document.createElement('div');h.className='heart';h.textContent=e||'❤';h.style.left=x+'px';h.style.top=y+'px';h.style.setProperty('--hx',(Math.random()*40-20)+'px');document.body.appendChild(h);setTimeout(()=>h.remove(),1400)}
let audioContext=null;
function meow(){
 if(!sound)return;
 try{
  const AudioCtx=window.AudioContext||window.webkitAudioContext;
  if(!AudioCtx)return;
  audioContext=audioContext||new AudioCtx();
  if(audioContext.state==="suspended")audioContext.resume().catch(()=>{});
  const a=audioContext,o=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain();
  o.type="sawtooth";
  o.frequency.setValueAtTime(520,a.currentTime);
  o.frequency.linearRampToValueAtTime(880,a.currentTime+.18);
  o.frequency.linearRampToValueAtTime(430,a.currentTime+.55);
  f.type="lowpass";f.frequency.value=1800;
  g.gain.setValueAtTime(.0001,a.currentTime);
  g.gain.exponentialRampToValueAtTime(.16,a.currentTime+.08);
  g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+.6);
  o.connect(f);f.connect(g);g.connect(a.destination);
  o.start();o.stop(a.currentTime+.62);
 }catch(e){}
}
const nf=cx=>G.fish.reduce((b,f)=>Math.abs(f.x-cx)<Math.abs(b-cx)?f.x:b,G.fish[0].x);
function pickPlat(){const a=[...document.querySelectorAll('.card,.stat,.btn,.blob,h2,.chip')].filter(e=>{const r=e.getBoundingClientRect();return r.top>140&&r.top<innerHeight-120&&r.width>70&&!e.closest('.cat2')});return a.length?a[Math.floor(Math.random()*a.length)]:null}
class Cat{
constructor(scale,leader,x){this.s=scale;this.leader=leader;this.W=130*scale;this.H=96*scale;this.x=x;this.y=0;this.vy=0;this.dir=1;this.idle=0;this.perchEl=null;this.state='';this.hov=0;this.pf=.5;this.pt=0;this.free=false;this.lineIndex={};
this.el=document.createElement('div');this.el.className='cat2';this.el.innerHTML=svg()+'<div class="bub"></div>';
this.el.setAttribute('role','button');this.el.setAttribute('tabindex','0');this.el.setAttribute('aria-label','Interactive portfolio cat');document.body.appendChild(this.el);
this.flip=this.el.querySelector('.flip');this.pup=this.el.querySelector('.pup');this.bub=this.el.querySelector('.bub');this.skin(skin);
this.el.querySelector('svg').style.cssText=`width:${this.W}px;height:${this.H}px`;
const pet= e => {e.stopPropagation();this.jump(16);this.say(null,'pet',true);meow();heart(this.x+this.W/2,innerHeight-this.y-this.H)};
this.el.addEventListener('click',pet);
this.el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pet(e)}});
this.el.addEventListener('mouseenter',()=>{this.hov=Date.now()});this.el.addEventListener('mouseleave',()=>{this.hov=0});
setInterval(()=>{this.blink()},3200+Math.random()*2000)}
skin(i){const k=SK[i%SK.length];this.el.style.setProperty('--c1',k.a);this.el.style.setProperty('--c2',k.b);this.el.style.setProperty('--c3',k.c)}
set(c){if(this.state===c)return;this.el.classList.remove('walk','run','sit','sleep','groom');this.state=c;if(c)this.el.classList.add(c)}
blink(){this.el.classList.add('blink');setTimeout(()=>this.el.classList.remove('blink'),140)}
say(t,k,force=false){
 if(this.bub.classList.contains('show')&&!force)return false;
 const key=k||'idle',lines=LINES[lang()][key]||LINES[lang()].idle;
 let message=t;
 if(!message){const i=this.lineIndex[key]||0;this.lineIndex[key]=(i+1)%lines.length;message=lines[i]}
 this.bub.textContent=message;
 this.bub.classList.add('show');
 clearTimeout(this.bt);
 this.bt=setTimeout(()=>this.bub.classList.remove('show'),key==='idle'?3000:2600);
 scheduleIdleSpeech();
 return true;
}
jump(v){if(this.vy===0&&this.y<=this.ground+1)this.vy=v}
step(){
let ground=0;if(this.perchEl){const r=this.perchEl.getBoundingClientRect();if(r.top<120||r.top>innerHeight-110||r.bottom<0){this.perchEl=null}else{ground=innerHeight-r.top;this.pt=(this.pt||0)+1;if(this.pt>150){this.pt=0;this.pf=Math.random()}this.tx=r.width>this.W+40?r.left+(r.width-this.W)*this.pf:r.left+r.width/2-this.W/2}}
this.ground=ground;
if(this.leader){this.tx=this.leader.x-this.leader.dir*70}else if(!this.perchEl){this.tx=G.fish.length?nf(this.x+this.W/2)-this.W/2:G.laser?G.laser.x-this.W/2:G.tx}
this.tx=Math.max(0,Math.min(innerWidth-this.W,this.tx));
const dx=this.tx-this.x,ad=Math.abs(dx),onG=this.vy===0&&this.y<=ground+1;
if(ad>(this.leader?55:10)){this.idle=0;this.dir=dx>0?1:-1;const sp=Math.min(ad*.07+2,ad>320?11:6)*(this.leader?.92:1);this.x+=this.dir*Math.min(sp,ad);this.set(ad>320?'run':'walk');
 if(onG&&ad>300&&Math.random()<.02)this.jump(16);else if(onG&&Math.random()<.004)this.jump(11)}
else{this.idle++;if(this.state==='walk'||this.state==='run')this.set('');
 if(this.idle>70&&this.state===''&&!this.perchEl){this.set('sit')}
 if(this.idle>260&&this.state==='sit'&&Math.random()<.01){this.set('groom');setTimeout(()=>{if(this.state==='groom')this.set('sit')},2600)}
 if(this.idle>720&&!this.leader){this.set('sleep')}
 if(this.leader&&this.leader.state==='sleep'&&this.idle>150)this.set('sleep');
 if(this.perchEl&&this.idle>10&&this.state==='')this.set('sit')}
if(this.perchEl&&onG&&this.y<ground-2&&ad<45&&!this.state.match(/walk|run/)){this.vy=Math.sqrt(2*1.1*(ground-this.y))+1.5}
if(this.y>ground||this.vy!==0){this.vy-=1.1;this.y+=this.vy;if(this.y<=ground&&this.vy<0){this.y=ground;this.vy=0;this.el.classList.add('pounce');setTimeout(()=>this.el.classList.remove('pounce'),500)}}
else if(this.y<ground-2&&ad>=45){/* waiting on floor */}
const fi=G.fish.findIndex(f=>Math.abs(this.x+this.W/2-f.x)<34);if(!this.leader&&fi>-1&&this.y<4){G.fish[fi].el.remove();G.fish.splice(fi,1);this.say(null,'eat',true);meow();for(let i=0;i<6;i++)setTimeout(()=>heart(this.x+this.W/2,innerHeight-this.H),i*120);this.idle=0}
if(G.laser&&!this.leader&&Math.abs(this.x+this.W/2-G.laser.x)<40){this.jump(17);this.set('')}
if(this.hov&&Date.now()-this.hov>700&&!this.state.match(/walk|run/)&&Math.random()<.035)heart(this.x+this.W/2+(Math.random()*40-20),innerHeight-this.y-this.H*.8)
if(this.state==='sleep'&&Date.now()-G.last<400){this.set('');this.idle=0;this.say(null,'wake',true)}
if(!this.leader&&!G.fish.length&&this.vy===0){const p=Math.random();if((this.perchEl&&p<.0015)||(!this.perchEl&&this.idle>240&&p<.004)){const e=pickPlat();if(e){this.perchEl=e;this.free=true;this.set('');this.say(null,'perch',true)}}}
this.el.style.transform=`translate(${this.x}px,${-this.y}px)`;
this.flip.style.transform=`scaleX(${this.dir})`;this.flip.style.transformOrigin='42px 31px';
const cx=this.x+this.W/2,cy=innerHeight-this.y-this.H/2,ex=G.mx-cx,ey=G.my-cy,m=Math.hypot(ex,ey)||1;
this.pup.style.transform=`translate(${ex/m*1.5*this.dir}px,${ey/m*1.2}px)`}
}
const main=new Cat(1,null,60);
let idleSpeechTimer=0;
function scheduleIdleSpeech(delay=11500){
 clearTimeout(idleSpeechTimer);
 if(document.hidden)return;
 idleSpeechTimer=setTimeout(()=>{
  if(document.hidden)return;
  if(main.state==='sleep'||main.bub.classList.contains('show')){scheduleIdleSpeech(900);return}
  main.say(null,'idle',true);
 },delay);
}
setTimeout(()=>main.say(lang()==='fa'?'سلام! من گربه‌ام':'Hi! I’m the site cat','idle',true),1500);
scheduleIdleSpeech(10000);
let animationFrame=0;
function loop(){if(document.hidden||reduceMotion){animationFrame=0;return}main.step();animationFrame=requestAnimationFrame(loop)}
function startLoop(){if(!reduceMotion&&!document.hidden&&!animationFrame)animationFrame=requestAnimationFrame(loop)}
function stopLoop(){if(animationFrame){cancelAnimationFrame(animationFrame);animationFrame=0}}
startLoop();
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){stopLoop();clearTimeout(idleSpeechTimer)}
 else{startLoop();scheduleIdleSpeech(5000)}
});
if(reduceMotion)main.el.style.transform='translate(60px,0px)';
addEventListener('mousemove',e=>{G.mx=e.clientX;G.my=e.clientY;G.tx=e.clientX-main.W/2;G.last=Date.now();
 if(main.perchEl&&!main.free){const r=main.perchEl.getBoundingClientRect();if(e.clientX<r.left-90||e.clientX>r.right+90||e.clientY<r.top-140||e.clientY>r.bottom+90){main.perchEl=null}}
 if(main.state==='sit'||main.state==='groom'||main.state==='sleep')main.set('')});
addEventListener('touchstart',e=>{const t=e.touches[0];G.mx=t.clientX;G.my=t.clientY;G.tx=t.clientX-main.W/2;G.last=Date.now()},{passive:true});
setInterval(()=>{if(document.hidden||Date.now()-G.last<=350||main.perchEl||G.fish.length)return;{const el=document.elementFromPoint(G.mx,G.my);if(!el||el.closest('.cat2'))return;const c=el.closest('.card,.stat,.btn,.blob,h2,.chip');if(c){const r=c.getBoundingClientRect();if(r.top>130&&r.top<innerHeight-120&&Math.abs(r.width)<900){main.perchEl=c;main.free=false;main.set('');main.say(null,'perch')}}}},350);
document.addEventListener('click',e=>{if(e.target.closest('a,button,input,.cat2,#pal,.card,.chip'))return;if(G.fish.length)return;
 const d=document.createElement('div');d.className='laser';d.style.left=e.clientX+'px';d.style.top=e.clientY+'px';document.body.appendChild(d);G.laser={x:e.clientX,el:d};main.perchEl=null;main.idle=0;main.set('');
 setTimeout(()=>{d.remove();if(G.laser&&G.laser.el===d)G.laser=null},2600)});
function feed(px){if(G.fish.length>=5){main.say(null,'full',true);return}let x=Math.max(40,Math.min(innerWidth-40,px));for(let t=0;t<8&&G.fish.some(f=>Math.abs(f.x-x)<70);t++)x=Math.max(40,Math.min(innerWidth-40,x+(Math.random()<.5?-1:1)*(70+Math.random()*120)));const d=document.createElement('div');d.className='fishd';d.textContent='🐟';d.style.left=(x-13)+'px';document.body.appendChild(d);G.fish.push({x,el:d});main.perchEl=null;main.idle=0;main.set('')}
$('#fishb').onclick=e=>{e.stopPropagation();feed(innerWidth*(.08+Math.random()*.84))};
addEventListener('keydown',e=>{if((e.code==='KeyF'||e.key.toLowerCase()==='f')&&!/input|textarea/i.test(document.activeElement.tagName)&&!e.ctrlKey&&!e.metaKey)feed(G.mx)});
$('#skinb').onclick=e=>{e.stopPropagation();skin=(skin+1)%SK.length;storage.set('catSkin',String(skin));main.skin(skin);main.say(null,'skin',true);meow()};
const sb=$('#sndb');const us=()=>sb.innerHTML=sound?'&#128266;':'&#128263;';us();
sb.onclick=e=>{e.stopPropagation();sound=!sound;storage.set('catSnd',sound?'on':'off');us();if(sound)meow()};
const TT={
 en:{
  fishb:['Feed the cat (F)','Feed the cat'],
  skinb:['Change cat colour','Change the cat colour'],
  sndb:['Toggle cat sound','Toggle cat sound'],
  theme:['Light or dark theme','Toggle colour theme'],
  top:['Back to top','Back to top']
 },
 fa:{
  fishb:['غذا دادن به گربه (کلید F)','غذا دادن به گربه'],
  skinb:['تغییر رنگ گربه','تغییر رنگ گربه'],
  sndb:['فعال یا غیرفعال کردن صدا','فعال یا غیرفعال کردن صدای گربه'],
  theme:['حالت روشن یا تاریک','تغییر پوسته رنگی'],
  top:['بازگشت به بالا','بازگشت به بالای صفحه']
 }
};
function tr(){
 const L=lang();
 for(const k in TT[L]){
  const e=document.getElementById(k);
  if(e){e.title=TT[L][k][0];e.setAttribute('aria-label',TT[L][k][1]);}
 }
}
tr();const langRoot=document.getElementById('root');if(langRoot)new MutationObserver(()=>{tr();main.say(lang()==='fa'?'میو! فارسی شد':'meow! English now')}).observe(langRoot,{attributes:true,attributeFilter:['lang']});
})();
