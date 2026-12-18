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

  const skills = ["R", "Python", "Power BI", "Regression", "Monte Carlo",
    "Data Mining", "Shiny", "scikit-learn", "igraph", "Survival Analysis", "Excel", "Git"];
  const marquee = $("#mq");
  if (marquee) {
    [...skills, ...skills].forEach(skill => {
      const item = document.createElement("span");
      item.textContent = skill;
      marquee.appendChild(item);
    });
  }

  const ring = $("#ring");
  if (ring) {
    addEventListener("mousemove", event => {
      ring.style.left = event.clientX + "px";
      ring.style.top = event.clientY + "px";
    }, { passive: true });
    document.addEventListener("mouseover", event => {
      ring.classList.toggle("big", !!event.target.closest("a,button,.card,.chip"));
    });
  }

  const canvas = $("#net");
  const context = canvas && canvas.getContext ? canvas.getContext("2d") : null;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (canvas && context && !reduceMotion) {
    let points = [], mouseX = -999, mouseY = -999, frame = 0;
    const resize = () => {
      const ratio = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(innerWidth * ratio);
      canvas.height = Math.floor(innerHeight * ratio);
      canvas.style.width = innerWidth + "px";
      canvas.style.height = innerHeight + "px";
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      points = Array.from({ length: Math.min(45, Math.ceil(innerWidth / 28)) }, () => ({
        x: Math.random() * innerWidth, y: Math.random() * innerHeight,
        vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35
      }));
    };
    resize();
    addEventListener("resize", resize, { passive: true });
    addEventListener("mousemove", event => {
      mouseX = event.clientX; mouseY = event.clientY;
    }, { passive: true });
    const draw = () => {
      if (document.hidden) { frame = requestAnimationFrame(draw); return; }
      context.clearRect(0, 0, innerWidth, innerHeight);
      context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--acc").trim() || "#e4572e";
      const color = context.fillStyle;
      points.forEach((point, index) => {
        point.x += point.vx; point.y += point.vy;
        if (point.x < 0 || point.x > innerWidth) point.vx *= -1;
        if (point.y < 0 || point.y > innerHeight) point.vy *= -1;
        context.globalAlpha = .45;
        context.beginPath(); context.arc(point.x, point.y, 1.5, 0, Math.PI * 2); context.fill();
        for (let j = index + 1; j < points.length; j++) {
          const other = points[j], distance = Math.hypot(point.x - other.x, point.y - other.y);
          if (distance < 115) {
            context.globalAlpha = (1 - distance / 115) * .22;
            context.strokeStyle = color; context.beginPath();
            context.moveTo(point.x, point.y); context.lineTo(other.x, other.y); context.stroke();
          }
        }
        const distance = Math.hypot(point.x - mouseX, point.y - mouseY);
        if (distance < 135) {
          context.globalAlpha = (1 - distance / 135) * .25;
          context.strokeStyle = color; context.beginPath();
          context.moveTo(point.x, point.y); context.lineTo(mouseX, mouseY); context.stroke();
        }
      });
      context.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && frame) cancelAnimationFrame(frame);
      else if (!document.hidden) frame = requestAnimationFrame(draw);
    });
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

  // Magnetic motion is disabled for touch and reduced-motion users.
  if (!reduceMotion && matchMedia("(hover: hover)").matches) {
    $$(".btn").forEach(button => {
      button.addEventListener("mousemove", event => {
        const rect = button.getBoundingClientRect();
        button.style.transform = `translate(${(event.clientX - rect.left - rect.width / 2) * .12}px,${(event.clientY - rect.top - rect.height / 2) * .16}px)`;
      });
      button.addEventListener("mouseleave", () => button.style.transform = "");
    });
  }

  const name = document.querySelector(".hero h1 em");
  if (name && matchMedia("(hover: hover)").matches && !reduceMotion) {
    const original = name.textContent;
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    name.addEventListener("mouseenter", () => {
      let step = 0;
      const timer = setInterval(() => {
        name.textContent = original.split("").map((char, index) =>
          char === " " || index < step ? char : chars[Math.floor(Math.random() * chars.length)]
        ).join("");
        if (++step > original.length) { name.textContent = original; clearInterval(timer); }
      }, 45);
    });
  }

  const sections = $$("section[id]");
  const navLinks = $$('nav ul a[href^="#"]');
  const topButton = $("#top");
  const updateScroll = () => {
    if (topButton) topButton.classList.toggle("vis", scrollY > 500);
    let current = "";
    sections.forEach(section => {
      if (scrollY >= section.offsetTop - 140) current = section.id;
    });
    navLinks.forEach(link => link.classList.toggle("act", link.getAttribute("href") === "#" + current));
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const bar = $("#bar");
    if (bar) bar.style.width = (max > 0 ? Math.min(100, scrollY / max * 100) : 0) + "%";
  };
  addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();
  if (topButton) topButton.addEventListener("click", () => scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  const greeting = $("#greet");
  const root = document.getElementById("root");
  const isPersian = () => root?.lang === "fa";
  const updateGreeting = () => {
    if (!greeting) return;
    const hour = Number(new Intl.DateTimeFormat("en", {
      hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Tehran"
    }).format(new Date()));
    greeting.textContent = isPersian()
      ? (hour < 5 ? "شب‌زنده‌دارها بیدارند 🦉" : hour < 12 ? "صبح بخیر ☀️" : hour < 18 ? "روز بخیر 🌤️" : "عصر بخیر 🌙")
      : (hour < 5 ? "Night owl mode 🦉" : hour < 12 ? "Good morning ☀️" : hour < 18 ? "Good afternoon 🌤️" : "Good evening 🌙");
  };
  updateGreeting();
  if (root && greeting) new MutationObserver(updateGreeting)
    .observe(root, { attributes:true, attributeFilter:["lang"] });
  const clock = $("#clock");
  if (clock) {
    const updateClock = () => {
      clock.textContent = new Intl.DateTimeFormat(isPersian() ? "fa-IR" : "en-GB", {
        timeZone: "Asia/Tehran", hour: "2-digit", minute: "2-digit"
      }).format(new Date());
    };
    updateClock();
    setInterval(updateClock, 30000);
    if (root) new MutationObserver(updateClock)
      .observe(root, { attributes:true, attributeFilter:["lang"] });
  }
  const visits = $("#visits");
  if (visits) {
    const count = Number(storage.get("visits") || 0) + 1;
    storage.set("visits", String(count));
    visits.textContent = String(count);
  }

  // Render GitHub API values as text, never as executable HTML.
  const repoGrid = $("#repos");
  if (repoGrid) {
    fetch("https://api.github.com/users/amiralisatvati/repos?sort=updated&per_page=100", {
      headers: { Accept: "application/vnd.github+json" }
    }).then(response => {
      if (!response.ok) throw new Error("GitHub API request failed");
      return response.json();
    }).then(repositories => {
      if (!Array.isArray(repositories)) throw new Error("Unexpected GitHub response");
      const own = repositories.filter(repo => !repo.fork);
      const count = $("#rc");
      if (count) count.textContent = String(own.length);
      const visible = own.filter(repo =>
        !["amiralisatvati.github.io", "documents-private"].includes(repo.name)
      ).slice(0, 9);
      const languages = [...new Set(visible.map(repo => repo.language).filter(Boolean))];
      const chips = $("#chips");
      if (chips) {
        ["__all__", ...languages].forEach((language, index) => {
          const button = document.createElement("button");
          button.className = "chip" + (index === 0 ? " on" : "");
          button.type = "button";
          button.textContent = language === "__all__" ? (isPersian() ? "همه" : "All") : language;
          button.dataset.language = language;
          button.addEventListener("click", () => {
            $(".chip").forEach(item => item.classList.toggle("on", item === button));
            $("#repos .card").forEach(card => {
              card.classList.toggle("hide", button.dataset.language !== "__all__" && card.dataset.language !== button.dataset.language);
            });
          });
          chips.appendChild(button);
        });
        if (root) new MutationObserver(() => {
          const all = chips.querySelector('[data-language="__all__"]');
          if (all) all.textContent = isPersian() ? "همه" : "All";
        }).observe(root, { attributes:true, attributeFilter:["lang"] });
      }
      repoGrid.replaceChildren();
      visible.forEach(repo => {
        const card = document.createElement("article");
        card.className = "card";
        card.dataset.language = repo.language || "";
        const heading = document.createElement("h3");
        const link = document.createElement("a");
        link.href = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(repo.html_url || "") ? repo.html_url : "https://github.com/amiralisatvati";
        link.target = "_blank"; link.rel = "noopener noreferrer";
        link.textContent = repo.name || "Untitled repository";
        heading.appendChild(link);
        const description = document.createElement("p");
        description.textContent = (isPersian() ? "مخزن عمومی پروژه؛ برای جزئیات فنی، مخزن را در GitHub ببینید." : (repo.description || "No description yet."));
        card.append(heading, description);
        if (repo.language) {
          const tag = document.createElement("span");
          tag.className = "tag"; tag.textContent = repo.language; card.appendChild(tag);
        }
        const meta = document.createElement("div");
        meta.className = "meta";
        [`★ ${Number(repo.stargazers_count) || 0}`, `⑂ ${Number(repo.forks_count) || 0}`,
          repo.pushed_at ? new Date(repo.pushed_at).toLocaleDateString(isPersian() ? "fa-IR" : "en-GB") : (isPersian() ? "تاریخ نامشخص" : "Date unavailable")
        ].forEach(value => { const item = document.createElement("span"); item.textContent = value; meta.appendChild(item); });
        card.appendChild(meta);
        repoGrid.appendChild(card);
      });
      if (!visible.length) {
        const empty = document.createElement("div"); empty.className = "card";
        empty.textContent = isPersian() ? "مخزن عمومی برای نمایش پیدا نشد." : "No public repositories to show."; repoGrid.appendChild(empty);
      }
    }).catch(() => {
      repoGrid.replaceChildren();
      const card = document.createElement("div"); card.className = "card";
      const message = document.createElement("p"); message.textContent = isPersian() ? "در حال حاضر دسترسی به GitHub ممکن نیست. " : "GitHub is unavailable right now. ";
      const link = document.createElement("a"); link.href = "https://github.com/amiralisatvati";
      link.textContent = fa ? "مشاهده نمایه GitHub" : "Open GitHub profile"; link.target = "_blank"; link.rel = "noopener noreferrer";
      message.appendChild(link); card.appendChild(message); repoGrid.appendChild(card);
    });
  }

  // Command palette
  const palette = $("#pal"), input = $("#pin"), list = $("#plist");
  if (palette && input && list) {
    const fa = document.getElementById("root")?.lang === "fa";
    const actions = [
      [fa ? "رفتن به پروژه‌ها" : "Go to Projects", () => location.hash = "#projects"],
      [fa ? "رفتن به مخازن GitHub" : "Go to Live GitHub", () => location.hash = "#live"],
      [fa ? "رفتن به جزوه‌ها" : "Go to Articles", () => location.hash = "#articles"],
      [fa ? "مشاهده گواهی‌ها" : "Open Certificates", () => location.href = "/certificates.html"],
      [fa ? "مشاهده نمایه GitHub" : "Open GitHub profile", () => window.open("https://github.com/amiralisatvati", "_blank", "noopener,noreferrer")],
      [fa ? "مشاهده LinkedIn" : "Open LinkedIn", () => window.open("https://linkedin.com/in/amirali-satvati", "_blank", "noopener,noreferrer")],
      [fa ? "حمایت از من" : "Buy me a coffee", () => window.open("https://www.coffeebede.com/amiralisatvati", "_blank", "noopener,noreferrer")],
      [fa ? "کپی ایمیل" : "Copy email", () => navigator.clipboard?.writeText("amirali.satvati@gmail.com").then(() => toast(fa ? "ایمیل کپی شد" : "Email copied")).catch(() => toast(fa ? "امکان کپی وجود ندارد" : "Copy is unavailable"))],
      [fa ? "تغییر پوسته" : "Toggle theme", () => $("#theme")?.click()],
      [fa ? "تغییر زبان" : "Switch language", () => $("#lang")?.click()]
    ];
    let filtered = actions, selected = 0;
    const render = () => {
      list.replaceChildren();
      filtered.forEach((action, index) => {
        const item = document.createElement("li");
        item.textContent = action[0];
        if (index === selected) item.classList.add("sel");
        item.addEventListener("click", () => run(index));
        list.appendChild(item);
      });
    };
    const run = index => {
      const action = filtered[index];
      if (!action) return;
      palette.classList.remove("open");
      action[1]();
    };
    const openPalette = () => {
      palette.classList.add("open"); input.value = "";
      filtered = actions; selected = 0; render(); input.focus();
    };
    addEventListener("keydown", event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault(); openPalette();
      } else if (event.key === "Escape") palette.classList.remove("open");
    });
    palette.addEventListener("click", event => {
      if (event.target === palette) palette.classList.remove("open");
    });
    input.addEventListener("input", () => {
      filtered = actions.filter(action => action[0].toLowerCase().includes(input.value.toLowerCase()));
      selected = 0; render();
    });
    input.addEventListener("keydown", event => {
      if (event.key === "ArrowDown") { event.preventDefault(); selected = Math.min(filtered.length - 1, selected + 1); render(); }
      else if (event.key === "ArrowUp") { event.preventDefault(); selected = Math.max(0, selected - 1); render(); }
      else if (event.key === "Enter") run(selected);
    });
    const actionContainer = document.querySelector("nav .wrap>div:last-child");
    if (actionContainer && !actionContainer.querySelector("[data-palette-trigger]")) {
      const button = document.createElement("button");
      button.className = "btn"; button.type = "button"; button.dataset.paletteTrigger = "true";
      button.textContent = fa ? "فرمان‌ها" : "Ctrl K"; button.setAttribute("aria-label", fa ? "باز کردن فهرست فرمان‌ها" : "Open command palette");
      button.addEventListener("click", openPalette); actionContainer.prepend(button);
    }
  }
})();
