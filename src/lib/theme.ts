export type Appearance = "auto" | "light" | "dark";
export const themeKey = "vertice.appearance";
export function saveAppearance(value: Appearance) {
  document.body.dataset.appearance = value;
  applyAppearance(value);
  try {
    localStorage.setItem(themeKey, value);
  } catch {}
  window.dispatchEvent(new Event("vertice-theme-change"));
}
export function parseAppearance(value: unknown): Appearance {
  return value === "light" || value === "dark" ? value : "auto";
}
export function applyAppearance(appearance: Appearance) {
  const body = document.body;
  const dark =
    appearance === "dark" ||
    (appearance === "auto" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);
  body.classList.remove("p-auto-dark-mode", "p-dark-mode", "p-light-mode");
  body.classList.add(
    appearance === "auto"
      ? "p-auto-dark-mode"
      : dark
        ? "p-dark-mode"
        : "p-light-mode",
  );
  document.documentElement.dataset.bsTheme = dark ? "dark" : "light";
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}
