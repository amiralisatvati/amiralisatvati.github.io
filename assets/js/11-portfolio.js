(() => {
  const root = document.documentElement;
  const body = document.body;
  const picker = document.querySelector(".accent-picker");
  const buttons = [...document.querySelectorAll(".accent-swatch[data-accent]")];
  const status = document.getElementById("accent-status");
  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch {} }
  };
  const accents = new Map([
    ["#bd5b3e","#f3e5df"],
    ["#267c78","#e0efed"],
    ["#7856a6","#eee7f6"],
    ["#c45172","#f7e6ec"]
  ]);
  const applyAccent = (color,persist=false) => {
    if (!accents.has(color)) return;
    body.style.setProperty("--accent",color);
    body.style.setProperty("--accent-soft",accents.get(color));
    buttons.forEach(button => button.setAttribute("aria-pressed",String(button.dataset.accent.toLowerCase()===color)));
    if (persist) storage.set("portfolio-accent",color);
    if (status) status.textContent = root.lang==="fa" ? "رنگ تأکیدی تغییر کرد." : "Accent colour changed.";
  };
  const saved = storage.get("portfolio-accent");
  applyAccent(accents.has(saved)?saved:"#bd5b3e");
  picker?.addEventListener("click",event=>{
    const button=event.target.closest(".accent-swatch[data-accent]");
    if (button) applyAccent(button.dataset.accent.toLowerCase(),true);
  });
})();
