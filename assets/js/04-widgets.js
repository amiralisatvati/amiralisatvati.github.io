(function () {
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const toast = message => {
    const node = $("#toast");
    if (!node) return;
    node.textContent = message;
    node.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => node.classList.remove("show"), 1800);
  };

  // A short, non-blocking loading indicator. Never delays access to the page.
  const pre = $("#pre");
  if (pre) {
    requestAnimationFrame(() => pre.classList.add("done"));
  }

  const skills = ["R", "Python", "Power BI", "SPSS", "Statistical Analysis",
    "Regression", "Monte Carlo", "Data Mining", "Shiny", "scikit-learn",
    "igraph", "Survival Analysis", "R Markdown", "Excel", "Git & GitHub"];
  const certificateNames = {
    fa: [
      "تجربه مجازی مقدماتی علم داده · Forage",
      "پایتون برای علم داده",
      "کارگاه تحلیل داده با پایتون",
      "کارگاه برنامه‌نویسی R در RStudio",
      "کارگاه Power BI",
      "هوش مصنوعی مولد برای تحلیل آماری داده‌ها",
      "یادگیری سریع‌تر Power BI با کمک هوش مصنوعی",
      "هنر حل مسئله با داده",
      "مدرسه تابستانه کسب‌وکار",
      "کارگاه پویانمایی با Canva"
    ],
    en: [
      "Data Science Introduction Virtual Experience",
      "Python for Data Science",
      "Data Analysis with Python Workshop",
      "R Programming in RStudio Workshop",
      "Power BI Workshop",
      "Generative AI for Statistical Data Analysis",
      "Learn Power BI Twice as Fast with AI",
      "The Art of Problem Solving with Data",
      "Summer Business School",
      "Canva Animation Workshop"
    ]
  };
  const marqueeLanguageRoot = $("#root");
  const renderMarquee = (selector, values) => {
    const track = $(selector);
    if (!track) return;
    track.replaceChildren();
    [...values, ...values].forEach(value => {
      const item = document.createElement("span");
      item.textContent = value;
      track.appendChild(item);
    });
  };
  const renderMarquees = () => {
    renderMarquee("#mq", skills);
    renderMarquee("#mqcerts", certificateNames[marqueeLanguageRoot?.lang === "fa" ? "fa" : "en"]);
  };
  renderMarquees();
  if (marqueeLanguageRoot) {
    new MutationObserver(renderMarquees)
      .observe(marqueeLanguageRoot, { attributes:true, attributeFilter:["lang"] });
  }

  const ring = $("#ring");
  if (ring) {
    let x = 0, y = 0, cursorFrame = 0;
    addEventListener("pointermove", event => {
      x = event.clientX;
      y = event.clientY;
      if (cursorFrame) return;
      cursorFrame = requestAnimationFrame(() => {
        ring.style.left = x + "px";
        ring.style.top = y + "px";
        ring.classList.add("ready");
        cursorFrame = 0;
      });
    }, { passive:true });
    document.addEventListener("pointerover", event => {
      ring.classList.toggle("big", !!event.target.closest?.("a,button,.card,.chip"));
    });
    document.addEventListener("pointerdown", () => ring.classList.add("pressed"));
    addEventListener("pointerup", () => ring.classList.remove("pressed"));
    addEventListener("blur", () => ring.classList.remove("ready","pressed","big"));
  }

  const canvas = $("#net");
  const context = canvas && canvas.getContext ? canvas.getContext("2d") : null;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (canvas && context && !reduceMotion) {
    let points=[],mouseX=-999,mouseY=-999,frame=0;
    const pointCount=matchMedia("(max-width:760px)").matches?36:72;
    const resize=()=>{
      const ratio=Math.min(devicePixelRatio||1,1.5);
      canvas.width=Math.floor(innerWidth*ratio);
      canvas.height=Math.floor(innerHeight*ratio);
      canvas.style.width=innerWidth+"px";
      canvas.style.height=innerHeight+"px";
      context.setTransform(ratio,0,0,ratio,0,0);
      points=Array.from({length:pointCount},()=>({
        x:Math.random()*innerWidth,y:Math.random()*innerHeight,
        vx:(Math.random()-.5)*.22,vy:(Math.random()-.5)*.22,
        phase:Math.random()*Math.PI*2,twinkle:.55+Math.random()*1.35,
        size:.65+Math.random()*1.05
      }));
    };
    const draw=()=>{
      frame=0;
      if(document.hidden)return;
      context.clearRect(0,0,innerWidth,innerHeight);
      context.fillStyle=getComputedStyle(document.documentElement).getPropertyValue("--acc").trim()||"#e4572e";
      const color=context.fillStyle;
      const time=performance.now()/1000;
      points.forEach((point,index)=>{
        point.x+=point.vx;point.y+=point.vy;
        if(point.x<0||point.x>innerWidth)point.vx*=-1;
        if(point.y<0||point.y>innerHeight)point.vy*=-1;
        const twinkle=.22+.58*(.5+.5*Math.sin(time*point.twinkle+point.phase));
        context.globalAlpha=twinkle;
        context.shadowColor=color;context.shadowBlur=point.size*3.4;
        context.beginPath();context.arc(point.x,point.y,point.size,0,Math.PI*2);context.fill();
        context.shadowBlur=0;
        for(let j=index+1;j<points.length;j++){
          const other=points[j],distance=Math.hypot(point.x-other.x,point.y-other.y);
          if(distance<94){
            context.globalAlpha=(1-distance/94)*.11;
            context.strokeStyle=color;context.beginPath();
            context.moveTo(point.x,point.y);context.lineTo(other.x,other.y);context.stroke();
          }
        }
        const distance=Math.hypot(point.x-mouseX,point.y-mouseY);
        if(distance<135){
          context.globalAlpha=(1-distance/135)*.15;
          context.strokeStyle=color;context.beginPath();
          context.moveTo(point.x,point.y);context.lineTo(mouseX,mouseY);context.stroke();
        }
      });
      context.globalAlpha=1;
      frame=requestAnimationFrame(draw);
    };
    const start=()=>{if(!document.hidden&&!frame)frame=requestAnimationFrame(draw);};
    const stop=()=>{if(frame){cancelAnimationFrame(frame);frame=0;}};
    resize();
    addEventListener("resize",resize,{passive:true});
    addEventListener("pointermove",event=>{mouseX=event.clientX;mouseY=event.clientY;},{passive:true});
    document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
    start();
  }

  // Local preferences are optional: the site still works if storage is blocked.
  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch {} }
  };
  const palettes = {
    "#e4572e": { secondary:"#1f6f78", tertiary:"#f2a65a" },
    "#1f6f78": { secondary:"#22d3ee", tertiary:"#f2a65a" },
    "#7c4dff": { secondary:"#22d3ee", tertiary:"#ff4d9a" },
    "#d81b60": { secondary:"#8b5cf6", tertiary:"#ff7a45" }
  };
  const aliases = {
    "#bd5b3e":"#e4572e",
    "#267c78":"#1f6f78",
    "#7856a6":"#7c4dff",
    "#c45172":"#d81b60"
  };
  const applyPalette = (primary, persist=false) => {
    const palette = palettes[primary];
    if (!palette) return;
    [document.documentElement, document.body].forEach(node => {
      node.style.setProperty("--acc", primary);
      node.style.setProperty("--acc2", palette.secondary);
      node.style.setProperty("--acc3", palette.tertiary);
    });
    $$(".swatches button").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.c.toLowerCase() === primary));
    });
    if (persist) {
      storage.set("acc", primary);
      const reverse = { "#e4572e":"#bd5b3e", "#1f6f78":"#267c78", "#7c4dff":"#7856a6", "#d81b60":"#c45172" };
      storage.set("portfolio-accent", reverse[primary]);
    }
    toast(document.documentElement.lang === "fa" ? "ترکیب رنگ تغییر کرد." : "Colour palette changed.");
  };
  const savedAccent = storage.get("acc") || storage.get("portfolio-accent");
  const selectedAccent = palettes[savedAccent] ? savedAccent : (aliases[savedAccent] || "#e4572e");
  applyPalette(selectedAccent);
  $$(".swatches button").forEach(button => button.addEventListener("click", () => {
    const color = (button.dataset.c || "").toLowerCase();
    applyPalette(color, true);
  }));

  // Subtle magnetic movement on desktop, with click feedback on all pointers.
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if(!reduceMotion&&finePointer){
    $$(".btn").forEach(button=>{
      button.addEventListener("pointermove",event=>{
        const rect=button.getBoundingClientRect();
        const dx=(event.clientX-rect.left-rect.width/2)*.07;
        const dy=(event.clientY-rect.top-rect.height/2)*.09;
        button.style.transform="translate("+dx+"px,"+dy+"px)";
      });
      button.addEventListener("pointerleave",()=>button.style.transform="");
    });
  }
  document.addEventListener("pointerdown",event=>{
    const button=event.target.closest(".btn");
    if(!button||reduceMotion)return;
    const rect=button.getBoundingClientRect();
    const ripple=document.createElement("span");
    ripple.className="click-ripple";
    ripple.style.left=(event.clientX-rect.left)+"px";
    ripple.style.top=(event.clientY-rect.top)+"px";
    button.appendChild(ripple);
    setTimeout(()=>ripple.remove(),650);
  });

  const name=document.querySelector(".hero h1 em");
  const languageRoot=document.getElementById("root");
  if(name&&finePointer&&!reduceMotion){
    let nameTimer=null;
    const restore=()=>{
      clearInterval(nameTimer);
      nameTimer=null;
      name.textContent=name.dataset.original||name.textContent;
    };
    const scramble=()=>{
      clearInterval(nameTimer);
      const original=name.textContent;
      name.dataset.original=original;
      const chars=languageRoot?.lang==="fa"?"ابتثجچحخدذرزژسشصضطظعغفقکگلمنوهی":"ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      let step=0;
      nameTimer=setInterval(()=>{
        name.textContent=original.split("").map((char,index)=>
          char===" "||index<step?char:chars[Math.floor(Math.random()*chars.length)]
        ).join("");
        if(++step>original.length){
          name.textContent=original;
          clearInterval(nameTimer);
          nameTimer=null;
        }
      },48);
    };
    name.addEventListener("mouseenter",scramble);
    name.addEventListener("mouseleave",restore);
    if(languageRoot)new MutationObserver(restore)
      .observe(languageRoot,{attributes:true,attributeFilter:["lang"]});
  }

  // Command palette: rebuild labels in the current language and only expose valid destinations.
  const palette=$("#pal"),input=$("#pin"),list=$("#plist");
  if(palette&&input&&list){
    const root=document.getElementById("root");
    const isFa=()=>root?.lang==="fa";
    let trigger=null,lastFocus=null,filtered=[],actions=[],selected=0;
    const buildActions=()=>{
      const fa=isFa();
      return [
        [fa?"رفتن به معرفی":"Go to About",()=>location.hash="#about"],
        [fa?"رفتن به مهارت‌ها":"Go to Skills",()=>location.hash="#skills"],
        [fa?"رفتن به پروژه‌ها":"Go to Projects",()=>location.hash="#projects"],
        [fa?"رفتن به گواهی‌ها":"Go to Certificates",()=>location.hash="#certificates"],
        [fa?"رفتن به جزوه‌ها":"Go to Study Notes",()=>location.hash="#articles"],
        [fa?"رفتن به تماس":"Go to Contact",()=>location.hash="#contact"],
        [fa?"صفحه کامل گواهی‌ها":"Full certificates page",()=>location.href="/certificates.html"],
        [fa?"کتابخانه جزوه‌ها":"Study-note library",()=>location.href="/resources.html"],
        [fa?"نمایه GitHub":"GitHub profile",()=>window.open("https://github.com/amiralisatvati","_blank","noopener,noreferrer")],
        [fa?"نمایه LinkedIn":"LinkedIn profile",()=>window.open("https://linkedin.com/in/amirali-satvati","_blank","noopener,noreferrer")],
        [fa?"کپی ایمیل":"Copy email",()=>{
          if(!navigator.clipboard?.writeText){toast(fa?"کپی در این مرورگر در دسترس نیست":"Clipboard is unavailable");return;}
          navigator.clipboard.writeText("amirali.satvati@gmail.com")
            .then(()=>toast(fa?"ایمیل کپی شد":"Email copied"))
            .catch(()=>toast(fa?"امکان کپی وجود ندارد":"Copy is unavailable"));
        }],
        [fa?"تغییر پوسته":"Toggle theme",()=>$("#theme")?.click()],
        [fa?"تغییر زبان":"Switch language",()=>$("#lang")?.click()]
      ];
    };
    const closePalette=(restore=true)=>{
      palette.classList.remove("open");
      palette.setAttribute("aria-hidden","true");
      if(trigger)trigger.setAttribute("aria-expanded","false");
      if(restore&&lastFocus?.isConnected)lastFocus.focus();
    };
    const render=()=>{
      list.replaceChildren();
      if(!filtered.length){
        const empty=document.createElement("li");
        empty.className="empty";
        empty.textContent=isFa()?"فرمانی پیدا نشد":"No commands found";
        empty.setAttribute("aria-disabled","true");
        list.appendChild(empty);
        return;
      }
      filtered.forEach((action,index)=>{
        const item=document.createElement("li");
        item.textContent=action[0];
        item.setAttribute("role","option");
        item.setAttribute("aria-selected",String(index===selected));
        if(index===selected)item.classList.add("sel");
        item.addEventListener("click",()=>run(index));
        list.appendChild(item);
      });
    };
    const run=index=>{
      const action=filtered[index];
      if(!action)return;
      closePalette(false);
      action[1]();
    };
    const openPalette=()=>{
      lastFocus=document.activeElement;
      actions=buildActions();
      filtered=actions;
      selected=0;
      input.value="";
      render();
      palette.classList.add("open");
      palette.setAttribute("aria-hidden","false");
      if(trigger)trigger.setAttribute("aria-expanded","true");
      input.focus();
    };
    const filter=()=>{
      const term=input.value.trim().toLocaleLowerCase();
      filtered=actions.filter(action=>action[0].toLocaleLowerCase().includes(term));
      selected=0;
      render();
    };
    trigger=document.querySelector("[data-palette-trigger]");
    if(!trigger){
      const actionContainer=document.querySelector("nav .wrap>div:last-child");
      if(actionContainer){
        trigger=document.createElement("button");
        trigger.className="btn";
        trigger.type="button";
        trigger.dataset.paletteTrigger="true";
        actionContainer.prepend(trigger);
      }
    }
    const syncTrigger=()=>{
      if(!trigger)return;
      trigger.textContent=isFa()?"فرمان‌ها":"Ctrl K";
      trigger.setAttribute("aria-label",isFa()?"باز کردن فهرست فرمان‌ها":"Open command palette");
      trigger.setAttribute("aria-haspopup","dialog");
      trigger.setAttribute("aria-controls","pal");
      trigger.setAttribute("aria-expanded",String(palette.classList.contains("open")));
    };
    syncTrigger();
    trigger?.addEventListener("click",openPalette);
    if(root)new MutationObserver(()=>{
      syncTrigger();
      if(palette.classList.contains("open")){
        actions=buildActions();
        filter();
      }
    }).observe(root,{attributes:true,attributeFilter:["lang"]});
    addEventListener("keydown",event=>{
      if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="k"){
        event.preventDefault();
        openPalette();
      }else if(event.key==="Escape"&&palette.classList.contains("open")){
        closePalette();
      }
    });
    palette.addEventListener("click",event=>{
      if(event.target===palette)closePalette();
    });
    input.addEventListener("input",filter);
    input.addEventListener("keydown",event=>{
      if(event.key==="ArrowDown"){
        event.preventDefault();
        selected=Math.min(filtered.length-1,selected+1);
        render();
      }else if(event.key==="ArrowUp"){
        event.preventDefault();
        selected=Math.max(0,selected-1);
        render();
      }else if(event.key==="Enter"){
        event.preventDefault();
        run(selected);
      }
    });
  }
})();