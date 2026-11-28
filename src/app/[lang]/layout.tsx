import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { ThemeSync } from "@/components/ThemeSync";
import { HTML_LANG, LOCALES, OG_LOCALE, alternates, getDict, isLocale, lp } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import Link from "next/link";
import { LocaleProvider } from "@/components/LocaleProvider";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDict(lang);
  const title = `${d.site.name} · ${d.site.subtitle} — ${d.site.full}`;
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: title, template: `%s | ${d.site.name} ${d.site.subtitle}` },
    description: d.site.metaDescription,
    applicationName: d.site.name,
    keywords: d.site.keywords,
    alternates: alternates(lang, "/"),
    openGraph: { type: "website", siteName: `${d.site.name} ${d.site.subtitle}`, title, description: d.site.metaDescription, locale: OG_LOCALE[lang] },
    twitter: { card: "summary_large_image", title, description: d.site.metaDescription },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f6f8" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1117" },
  ],
  colorScheme: "dark light",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  return (
    <html lang={HTML_LANG[lang]} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <LocaleProvider lang={lang}>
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
          {children}
        </main>
        <Footer lang={lang} />
        </LocaleProvider>
      </body>
    </html>
  );
}
