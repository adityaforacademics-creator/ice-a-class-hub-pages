(() => {
  const key = "ice-attendance-theme";
  let saved;
  try { saved = localStorage.getItem(key); } catch { /* Use the default. */ }
  let button;

  function apply() {
    const dark = saved !== "light";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]').content = dark ? "#1c1d1b" : "#f6f3ec";
    if (button) {
      button.setAttribute("aria-pressed", String(dark));
      button.title = dark ? "Switch to light mode" : "Switch to dark mode";
    }
  }

  apply();
  document.addEventListener("DOMContentLoaded", () => {
    button = document.getElementById("theme-toggle");
    apply();
    button.addEventListener("click", () => {
      saved = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem(key, saved); } catch { /* Keep the setting for this page. */ }
      apply();
    });
  });
})();
