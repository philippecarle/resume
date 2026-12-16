const toggle = document.querySelector<HTMLButtonElement>("#theme")!;
const systemTheme = matchMedia("(prefers-color-scheme: dark)");
const key = "dark-mode";
let preference: boolean | undefined;

try {
  const saved = localStorage.getItem(key);
  if (saved === "on" || saved === "off") preference = saved === "on";
} catch {
  // Storage can be disabled. The button still works for this visit.
}

function applyTheme() {
  const dark = preference ?? systemTheme.matches;
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  toggle.setAttribute("aria-pressed", String(dark));
}

applyTheme();
toggle.hidden = false;
systemTheme.addEventListener("change", applyTheme);
toggle.addEventListener("click", () => {
  preference = !(preference ?? systemTheme.matches);
  applyTheme();
  try {
    localStorage.setItem(key, preference ? "on" : "off");
  } catch {
    // Keep the in-memory preference.
  }
});
