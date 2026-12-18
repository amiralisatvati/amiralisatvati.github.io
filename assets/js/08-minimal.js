(() => {
  const button = document.getElementById("theme");
  const meta = document.querySelector('meta[name="theme-color"]');
  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch {} }
  };

  const apply = dark => {
    document.body.classList.toggle("dark", dark);
    if (button) {
      button.textContent = dark ? "☀" : "☾";
      button.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
      button.setAttribute("aria-pressed", String(dark));
    }
    if (meta) meta.content = dark ? "#171513" : "#faf8f5";
  };

  apply(storage.get("theme") === "dark");
  button?.addEventListener("click", () => {
    const dark = !document.body.classList.contains("dark");
    apply(dark);
    storage.set("theme", dark ? "dark" : "light");
  });
})();