import "./globals.css";
import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { NotFoundView } from "@/components/NotFoundView";
import { SiteHeader } from "@/components/SiteHeader";
import { ThemeSync } from "@/components/ThemeSync";
import { HTML_LANG, getDict, lp } from "@/lib/i18n";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import Link from "next/link";

export const metadata: Metadata = { title: "404", robots: { index: false, follow: true } };

const NF_LANG_SCRIPT =
  '(function(){try{var en=location.pathname.indexOf("/en")===0;var z=document.querySelector("[data-lve-nf=zh]");var e=document.querySelector("[data-lve-nf=en]");if(en&&z&&e){z.hidden=true;e.hidden=false;}}catch(err){}})();';

/** 全局 404：默认中文。两份文案都写入文档，以便 __next_error__ 壳下 curl 仍能读到自定义正文。不读取 cookies/headers，以免整站变成动态渲染。 */
export default function RootNotFound() {
  const lang = "zh" as const;
  const d = getDict(lang);
  return (
    <html lang={HTML_LANG[lang]} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <ThemeSync />
        <a href="#main" className="skip-link">{d.a11y.skip}</a>
        <div className="border-b border-amber/25 bg-amber/10">
          <p className="shell py-2 text-center text-[11px] leading-snug text-amber sm:text-xs">
            ⚠ {d.banner.text}{" "}
            <Link href={lp(lang, "/about") + "#disclaimer"} className="font-semibold text-amber underline">{d.banner.link}</Link>
          </p>
        </div>
        <SiteHeader lang={lang} d={{ header: d.header, nav: d.nav, a11y: d.a11y, subtitle: d.site.subtitle }} />
        <main id="main" className="shell w-full flex-1 py-8 sm:py-10">
          <div data-lve-nf="zh">
            <NotFoundView lang="zh" />
          </div>
          <div data-lve-nf="en" hidden>
            <NotFoundView lang="en" />
          </div>
          <script dangerouslySetInnerHTML={{ __html: NF_LANG_SCRIPT }} />
        </main>
        <Footer lang={lang} />
      </body>
    </html>
  );
}
