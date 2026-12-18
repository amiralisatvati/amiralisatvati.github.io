/* Remove the ChatGPT referral marker from the visible address bar. */
(() => {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.get("utm_source") !== "chatgpt.com") return;
    url.searchParams.delete("utm_source");
    const clean = url.pathname + (url.search ? url.search : "") + url.hash;
    window.history.replaceState(window.history.state, "", clean);
  } catch {
    // Keep the page usable if URL or history APIs are unavailable.
  }
})();
