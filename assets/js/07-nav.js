(() => {
  const button = document.getElementById("burger");
  const menu = document.getElementById("mmenu");
  if (button && menu) {
    const close = () => {
      menu.classList.remove("open");
      button.setAttribute("aria-expanded", "false");
    };
    button.addEventListener("click", () => {
      const open = menu.classList.toggle("open");
      button.setAttribute("aria-expanded", String(open));
    });
    menu.querySelectorAll("a").forEach(link => link.addEventListener("click", close));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && menu.classList.contains("open")) {
        close();
        button.focus();
      }
    });
    document.addEventListener("click", event => {
      if (!menu.contains(event.target) && !button.contains(event.target)) close();
    });
  }

  const counters = document.querySelectorAll(".c2");
  const animate = element => {
    const target = Number(element.dataset.t);
    if (!Number.isFinite(target)) return;
    let value = 0;
    const step = Math.max(1, Math.ceil(target / 30));
    const timer = setInterval(() => {
      value = Math.min(target, value + step);
      element.textContent = String(value);
      if (value >= target) clearInterval(timer);
    }, 35);
  };
  if ("IntersectionObserver" in window &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      animate(entry.target);
      observer.unobserve(entry.target);
    }));
    counters.forEach(element => observer.observe(element));
  } else {
    counters.forEach(element => {
      const target = Number(element.dataset.t);
      if (Number.isFinite(target)) element.textContent = String(target);
    });
  }
})();
