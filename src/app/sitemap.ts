import type { MetadataRoute } from "next";
import { LOCALES, lp } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import { getAllVulns } from "@/lib/vulns";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const pages = ["/", "/vulns", "/hall-of-fame", "/scoring", "/submit", "/about"];
  const withAlt = (path: string, lastModified?: string) =>
    LOCALES.map((l) => ({
      url: `${base}${lp(l, path)}`,
      ...(lastModified ? { lastModified } : {}),
      alternates: { languages: { "zh-CN": `${base}${lp("zh", path)}`, en: `${base}${lp("en", path)}` } },
    }));
  return [...pages.flatMap((p) => withAlt(p)), ...getAllVulns().flatMap((v) => withAlt(`/vulns/${v.id}`, v.createdAt))];
}
