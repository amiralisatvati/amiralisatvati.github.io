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
  const savedAccent = storage.get("acc");
  if (savedAccent && /^#[0-9a-f]{6}$/i.test(savedAccent)) {
    document.documentElement.style.setProperty("--acc", savedAccent);
  }
  $$(".swatches button").forEach(button => button.addEventListener("click", () => {
    const color = button.dataset.c;
    if (!/^#[0-9a-f]{6}$/i.test(color || "")) return;
    document.documentElement.style.setProperty("--acc", color);
    storage.set("acc", color);
    toast("Accent changed");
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
  if (greeting) {
    const hour = Number(new Intl.DateTimeFormat("en", {
      hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Tehran"
    }).format(new Date()));
    greeting.textContent = hour < 5 ? "Night owl mode 🦉" :
      hour < 12 ? "Good morning ☀️" : hour < 18 ? "Good afternoon 🌤️" : "Good evening 🌙";
  }
  const clock = $("#clock");
  if (clock) {
    const updateClock = () => {
      clock.textContent = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Tehran", hour: "2-digit", minute: "2-digit"
      }).format(new Date());
    };
    updateClock();
    setInterval(updateClock, 30000);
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
        ["All", ...languages].forEach((language, index) => {
          const button = document.createElement("button");
          button.className = "chip" + (index === 0 ? " on" : "");
          button.type = "button";
          button.textContent = language;
          button.dataset.language = language;
          button.addEventListener("click", () => {
            $$(".chip").forEach(item => item.classList.toggle("on", item === button));
            $$("#repos .card").forEach(card => {
              card.classList.toggle("hide", language !== "All" && card.dataset.language !== language);
            });
          });
          chips.appendChild(button);
        });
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
        description.textContent = repo.description || "No description yet.";
        card.append(heading, description);
        if (repo.language) {
          const tag = document.createElement("span");
          tag.className = "tag"; tag.textContent = repo.language; card.appendChild(tag);
        }
        const meta = document.createElement("div");
        meta.className = "meta";
        [`★ ${Number(repo.stargazers_count) || 0}`, `⑂ ${Number(repo.forks_count) || 0}`,
          repo.pushed_at ? new Date(repo.pushed_at).toLocaleDateString("en-GB") : "Date unavailable"
        ].forEach(value => { const item = document.createElement("span"); item.textContent = value; meta.appendChild(item); });
        card.appendChild(meta);
        repoGrid.appendChild(card);
      });
      if (!visible.length) {
        const empty = document.createElement("div"); empty.className = "card";
        empty.textContent = "No public repositories to show."; repoGrid.appendChild(empty);
      }
    }).catch(() => {
      repoGrid.replaceChildren();
      const card = document.createElement("div"); card.className = "card";
      const message = document.createElement("p"); message.textContent = "GitHub is unavailable right now. ";
      const link = document.createElement("a"); link.href = "https://github.com/amiralisatvati";
      link.textContent = "Open GitHub profile"; link.target = "_blank"; link.rel = "noopener noreferrer";
      message.appendChild(link); card.appendChild(message); repoGrid.appendChild(card);
    });
  }

  // Terminal output is text-only; typed commands cannot inject markup.
  const output = $("#tout"), terminalForm = $("#tf"), terminalInput = $("#ti");
  if (output && terminalForm && terminalInput) {
    const commands = {
      help: "Commands: whoami, skills, projects, education, contact, github, donate, theme, cat, clear",
      whoami: "Amir Ali Satvati — Statistics student & data analyst.",
      skills: "R, Python, Power BI, Excel, regression, simulation, data mining, survival analysis.",
      projects: "RView, statistical analysis, simulation, Power BI dashboards, machine-learning notebooks.",
      education: "B.Sc. Statistics, Ferdowsi University of Mashhad.",
      contact: "amirali.satvati@gmail.com | linkedin.com/in/amirali-satvati",
      cat: "/\\_/\\\n( o.o )  meow!\n > ^ <"
    };
    terminalForm.addEventListener("submit", event => {
      event.preventDefault();
      const command = terminalInput.value.trim().toLowerCase().slice(0, 80);
      terminalInput.value = "";
      if (!command) return;
      if (command === "clear") { output.replaceChildren(); return; }
      const line = document.createElement("div");
      line.className = "c"; line.textContent = "$ " + command;
      const result = document.createElement("div");
      if (command === "theme") {
        const themeButton = $("#theme"); if (themeButton) themeButton.click();
        result.textContent = "Theme toggled.";
      } else if (command === "github" || command === "donate") {
        const url = command === "github" ? "https://github.com/amiralisatvati" : "https://www.coffeebede.com/amiralisatvati";
        result.textContent = "Opening " + url;
        window.open(url, "_blank", "noopener,noreferrer");
      } else result.textContent = commands[command] || "command not found: " + command;
      output.append(line, result);
      output.scrollTop = output.scrollHeight;
    });
  }

  // Command palette
  const palette = $("#pal"), input = $("#pin"), list = $("#plist");
  if (palette && input && list) {
    const actions = [
      ["Go to Projects", () => location.hash = "#projects"],
      ["Go to Live GitHub", () => location.hash = "#live"],
      ["Go to Terminal", () => location.hash = "#terminal"],
      ["Open Certificates", () => location.href = "/certificates.html"],
      ["Open GitHub profile", () => window.open("https://github.com/amiralisatvati", "_blank", "noopener,noreferrer")],
      ["Open LinkedIn", () => window.open("https://linkedin.com/in/amirali-satvati", "_blank", "noopener,noreferrer")],
      ["Buy me a coffee", () => window.open("https://www.coffeebede.com/amiralisatvati", "_blank", "noopener,noreferrer")],
      ["Copy email", () => navigator.clipboard?.writeText("amirali.satvati@gmail.com").then(() => toast("Email copied")).catch(() => toast("Copy is unavailable"))],
      ["Toggle theme", () => $("#theme")?.click()],
      ["Switch language", () => $("#lang")?.click()]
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
      button.textContent = "Ctrl K"; button.setAttribute("aria-label", "Open command palette");
      button.addEventListener("click", openPalette); actionContainer.prepend(button);
    }
  }
})();
