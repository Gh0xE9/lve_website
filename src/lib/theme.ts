export const THEME_STORAGE_KEY = "lve-theme";
export const THEME_COLORS = { light: "#f4f7fa", dark: "#0a0f14" } as const;
export type Theme = keyof typeof THEME_COLORS;

/** Runs in <head> before paint: apply stored theme, or follow prefers-color-scheme. */
export const THEME_INIT_SCRIPT = `(function(){try{var k=${JSON.stringify(THEME_STORAGE_KEY)};var t=localStorage.getItem(k);if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";}document.documentElement.setAttribute("data-theme",t);var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",t==="light"?${JSON.stringify(THEME_COLORS.light)}:${JSON.stringify(THEME_COLORS.dark)});}catch(e){document.documentElement.setAttribute("data-theme","dark");}})();`;
