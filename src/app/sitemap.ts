import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { getAllVulns } from "@/lib/vulns";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const pages = ["", "/vulns", "/hall-of-fame", "/scoring", "/submit", "/about"].map((p) => ({ url: `${base}${p}` }));
  const vulns = getAllVulns().map((v) => ({ url: `${base}/vulns/${v.id}`, lastModified: v.createdAt }));
  return [...pages, ...vulns];
}
