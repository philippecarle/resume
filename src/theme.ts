const toggle = document.querySelector<HTMLButtonElement>("#theme")!;
const root = document.documentElement;
const themeColor = document.querySelector<HTMLMetaElement>(
  'meta[name="theme-color"]',
)!;

function applyTheme(dark: boolean) {
  root.dataset.theme = dark ? "dark" : "light";
  themeColor.content = dark ? "#1c111e" : "#fff2f8";
  toggle.setAttribute("aria-pressed", String(dark));
}

applyTheme(root.dataset.theme === "dark");
toggle.hidden = false;
toggle.addEventListener("click", () => {
  const dark = root.dataset.theme !== "dark";
  applyTheme(dark);
  try {
    localStorage.setItem("dark-mode", dark ? "on" : "off");
  } catch {
    // Keep the in-memory preference.
  }
});
