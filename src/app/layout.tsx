import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SITE_FULL_NAME, SITE_NAME, SITE_SUBTITLE, SITE_TAGLINE, siteUrl } from "@/lib/site";
import { THEME_INIT_SCRIPT } from "@/lib/theme";

const title = `${SITE_NAME} · ${SITE_SUBTITLE} — ${SITE_FULL_NAME}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: title, template: `%s | ${SITE_NAME} ${SITE_SUBTITLE}` },
  description: SITE_TAGLINE,
  applicationName: SITE_NAME,
  keywords: ["LVE", "弱智洞", "漏洞收录", "默认口令", "白盒审计", "CVE parody", "Lame Vulnerabilities and Exposures"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: `${SITE_NAME} ${SITE_SUBTITLE}`,
    title,
    description: SITE_TAGLINE,
    locale: "zh_CN",
  },
  twitter: { card: "summary_large_image", title, description: SITE_TAGLINE },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f7f4" },
    { media: "(prefers-color-scheme: dark)", color: "#070a09" },
  ],
  colorScheme: "dark light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <a href="#main" className="skip-link">跳到主要内容</a>
        <Header />
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
