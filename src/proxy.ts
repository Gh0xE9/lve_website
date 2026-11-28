import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["zh", "en"] as const;
const COOKIE = "lve-lang";

function pickLocale(req: NextRequest): (typeof LOCALES)[number] {
  const c = req.cookies.get(COOKIE)?.value;
  if (c === "zh" || c === "en") return c;
  const header = req.headers.get("accept-language") ?? "";
  for (const part of header.split(",")) {
    const tag = part.trim().split(";")[0].toLowerCase();
    if (tag.startsWith("zh")) return "zh";
    if (tag.startsWith("en")) return "en";
  }
  return "zh";
}

/** 没有语言前缀的路径 → 按 Cookie / Accept-Language 跳到 /zh 或 /en。 */
export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = `/${pickLocale(req)}${pathname === "/" ? "" : pathname}`;
  url.search = search;
  return NextResponse.redirect(url);
}

export const config = {
  // 跳过 _next、带扩展名的静态文件（icon.svg / sitemap.xml / robots.txt …）
  matcher: ["/((?!_next/|api/|.*\\..*).*)"],
};
