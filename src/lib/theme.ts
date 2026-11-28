export const THEME_STORAGE_KEY = "lve-theme";
export const THEME_COLORS = { light: "#f5f6f8", dark: "#0d1117" } as const;
export type Theme = keyof typeof THEME_COLORS;

/** 读出已保存的主题；没有的话跟随系统，再没有就用暗色。 */
export function readStoredTheme(): Theme {
  try {
    const t = localStorage.getItem(THEME_STORAGE_KEY);
    if (t === "light" || t === "dark") return t;
  } catch {
    /* private mode */
  }
  if (typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: light)").matches) return "light";
  return "dark";
}

/** 把主题写到 <html data-theme> 和 theme-color。语言切换会换整棵 <html>，必须在客户端导航后重放。 */
export function applyTheme(theme: Theme, animate = false) {
  if (typeof document === "undefined") return;
  if (animate) {
    const root = document.documentElement;
    root.classList.add("theme-anim");
    window.setTimeout(() => root.classList.remove("theme-anim"), 320);
  }
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    /* private mode */
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", THEME_COLORS[theme]);
}

/** Runs in <head> before paint: apply stored theme, or follow prefers-color-scheme. */
export const THEME_INIT_SCRIPT = `(function(){try{var k=${JSON.stringify(THEME_STORAGE_KEY)};var t=localStorage.getItem(k);if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";}document.documentElement.setAttribute("data-theme",t);var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",t==="light"?${JSON.stringify(THEME_COLORS.light)}:${JSON.stringify(THEME_COLORS.dark)});}catch(e){document.documentElement.setAttribute("data-theme","dark");}})();`;
