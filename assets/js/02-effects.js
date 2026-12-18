(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealItems = document.querySelectorAll("section h2,.card,.band,.hero>div,.page-card");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      });
    }, { threshold: .12 });
    revealItems.forEach((element, index) => {
      element.classList.add("reveal");
      element.style.transitionDelay = (index % 4) * 55 + "ms";
      observer.observe(element);
    });
  } else {
    revealItems.forEach(element => element.classList.add("in"));
  }

  const glow = document.getElementById("glow");
  if (glow && !reduceMotion && window.matchMedia("(hover: hover)").matches) {
    window.addEventListener("pointermove", event => {
      glow.style.left = event.clientX + "px";
      glow.style.top = event.clientY + "px";
    }, { passive: true });
  }

  if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
    document.addEventListener("pointermove", event => {
      const card = event.target.closest(".card,.page-card");
      if (!card || !card.matches(":hover")) return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      card.style.transform = `perspective(900px) rotateY(${x * 3}deg) rotateX(${-y * 3}deg) translateY(-2px)`;
    }, { passive: true });
    document.addEventListener("pointerout", event => {
      const card = event.target.closest(".card,.page-card");
      if (card && !card.contains(event.relatedTarget)) card.style.transform = "";
    });
  }

  const typeTarget = document.getElementById("type");
  const root = document.getElementById("root");
  if (typeTarget && root && !reduceMotion) {
    const words = {
      en: ["Statistics student", "Data analyst", "R and Python", "Power BI dashboards"],
      fa: ["دانشجوی آمار", "تحلیلگر داده", "R و پایتون", "داشبوردهای Power BI"]
    };
    let wordIndex = 0, charIndex = 0, deleting = false, timer = null;
    const tick = () => {
      const list = root.lang === "fa" ? words.fa : words.en;
      const word = list[wordIndex % list.length];
      typeTarget.textContent = word.slice(0, charIndex);
      if (!deleting && charIndex === word.length) {
        deleting = true;
        timer = setTimeout(tick, 1250);
        return;
      }
      if (deleting && charIndex === 0) {
        deleting = false;
        wordIndex++;
      }
      charIndex += deleting ? -1 : 1;
      timer = setTimeout(tick, deleting ? 38 : 75);
    };
    tick();
    new MutationObserver(() => {
      clearTimeout(timer);
      charIndex = 0;
      deleting = false;
      tick();
    }).observe(root, { attributes:true, attributeFilter:["lang"] });
  }
})();
