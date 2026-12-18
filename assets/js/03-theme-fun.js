(function () {
  const cat = document.getElementById("cat");
  const bubble = document.getElementById("bubble");
  const themeButton = document.getElementById("theme");
  const root = document.getElementById("root");
  const isPersian = () => root?.lang === "fa";
  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch {} }
  };

  // The detailed interactive cat is implemented in 05-cat.js.
  // Keep this legacy mascot hidden and inert to avoid running two animation loops.
  if (cat) {
    cat.hidden = true;
    cat.setAttribute("aria-hidden", "true");
  }

  const say = message => {
    if (!bubble) return;
    bubble.textContent = message;
    bubble.classList.add("show");
    clearTimeout(say.timer);
    say.timer = setTimeout(() => bubble.classList.remove("show"), 1300);
  };

  const applyTheme = dark => {
    document.body.classList.toggle("dark", dark);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.content = dark ? "#06060f" : "#faf7f2";
    if (themeButton) {
      themeButton.textContent = dark ? "☀️" : "🌙";
      themeButton.setAttribute("aria-label", isPersian() ? (dark ? "تغییر به حالت روشن" : "تغییر به حالت تاریک") : (dark ? "Switch to light theme" : "Switch to dark theme"));
      themeButton.setAttribute("aria-pressed", String(dark));
    }
  };

  applyTheme(storage.get("theme") !== "light");
  if (root) new MutationObserver(() => applyTheme(document.body.classList.contains("dark")))
    .observe(root, { attributes:true, attributeFilter:["lang"] });
  if (themeButton) {
    themeButton.addEventListener("click", () => {
      const dark = !document.body.classList.contains("dark");
      applyTheme(dark);
      storage.set("theme", dark ? "dark" : "light");
      say(isPersian() ? (dark ? "حالت شب فعال شد" : "حالت روز فعال شد") : (dark ? "Night mode" : "Day mode"));
    });
  }

  const confetti = (x, y) => {
    const colors = ["#e4572e", "#f2a65a", "#1f6f78", "#ffdd00", "#a78bfa"];
    for (let i = 0; i < 24; i++) {
      const piece = document.createElement("span");
      piece.className = "confetti";
      piece.style.left = x + "px";
      piece.style.top = y + "px";
      piece.style.background = colors[i % colors.length];
      piece.style.setProperty("--dx", (Math.random() * 300 - 150) + "px");
      piece.style.setProperty("--dy", (Math.random() * -220 - 30) + "px");
      piece.style.setProperty("--r", (Math.random() * 540) + "deg");
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 1500);
    }
  };

  document.querySelectorAll('a[href*="coffeebede"]').forEach(link => {
    link.addEventListener("click", () => {
      const rect = link.getBoundingClientRect();
      confetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
    });
  });

  // Small keyboard easter egg; do not intercept typing in form fields.
  let sequence = [];
  addEventListener("keydown", event => {
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "") || event.ctrlKey || event.metaKey) return;
    sequence = [...sequence, event.key].slice(-4);
    if (sequence.join(",") === "ArrowUp,ArrowUp,ArrowDown,ArrowDown") {
      confetti(innerWidth / 2, innerHeight / 2);
      say("Cat party!");
      document.dispatchEvent(new CustomEvent("portfolio:cat-party"));
    }
  });
})();
