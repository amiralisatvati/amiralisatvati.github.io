(() => {
  const root = document.getElementById("root");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canObserve = "IntersectionObserver" in window;
  const revealItems = [...new Set(document.querySelectorAll(
    ".hero-copy,.blob,section[id] h2,section[id] .section-kicker,section[id] .section-intro," +
    "section[id] .card,section[id] .hl > div,section[id] .section-more,footer"
  ))];

  if (!reduceMotion && canObserve) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      });
    }, { threshold: .12, rootMargin: "0px 0px -36px 0px" });

    revealItems.forEach((element,index) => {
      element.classList.add("reveal");
      element.style.transitionDelay = ((index % 4) * 65) + "ms";
      observer.observe(element);
    });
  } else {
    revealItems.forEach(element => element.classList.add("in"));
  }

  const glow = document.getElementById("glow");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (glow && !reduceMotion && finePointer) {
    window.addEventListener("pointermove",event => {
      glow.style.left = event.clientX + "px";
      glow.style.top = event.clientY + "px";
    },{passive:true});
  }

  const typeTarget = document.getElementById("type");
  if (typeTarget && root) {
    const words = {
      en:["Statistics student","Data analyst","R and Python","Power BI dashboards"],
      fa:["دانشجوی آمار","تحلیلگر داده","R و پایتون","داشبوردهای Power BI"]
    };
    let wordIndex=0,charIndex=0,deleting=false,timer=null;
    const currentWords=()=>root.lang==="fa"?words.fa:words.en;
    const tick=()=>{
      if(document.hidden)return;
      const list=currentWords();
      const word=list[wordIndex%list.length];
      typeTarget.textContent=word.slice(0,charIndex);
      if(!deleting&&charIndex===word.length){
        deleting=true;
        timer=setTimeout(tick,1350);
        return;
      }
      if(deleting&&charIndex===0){
        deleting=false;
        wordIndex++;
      }
      charIndex+=deleting?-1:1;
      timer=setTimeout(tick,deleting?36:78);
    };
    const reset=()=>{
      clearTimeout(timer);
      charIndex=0;
      deleting=false;
      if(reduceMotion){
        typeTarget.textContent=currentWords()[0];
      }else if(!document.hidden){
        tick();
      }
    };
    reset();
    document.addEventListener("visibilitychange",()=>{
      clearTimeout(timer);
      if(document.hidden)return;
      if(reduceMotion)typeTarget.textContent=currentWords()[0];
      else tick();
    });
    new MutationObserver(reset).observe(root,{attributes:true,attributeFilter:["lang"]});
  }
})();
