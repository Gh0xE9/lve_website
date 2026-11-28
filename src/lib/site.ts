export const SITE_NAME = "LVE";
export const SITE_FULL_NAME = "Lame Vulnerabilities and Exposures";
export const SITE_SUBTITLE = "弱智洞收录中心";
export const SITE_TAGLINE =
  "CVE 收录高质量漏洞，LVE 收录开源框架里的默认口令，以及白盒审计挖出来、安全人员一看就觉得“然并卵”的弱智洞。";
export const TEMPLATE_FILE = "lve-submission.yml";

/** owner/name of the GitHub repo that hosts the submission Issues. */
export const REPO = (process.env.NEXT_PUBLIC_LVE_REPO || "Gh0xE9/novuln_website").trim();

export const REPO_URL = `https://github.com/${REPO}`;
export const ISSUES_URL = `${REPO_URL}/issues`;
export const SUBMIT_URL = `${REPO_URL}/issues/new?template=${TEMPLATE_FILE}`;
export const OPEN_RECORDS_URL = `${ISSUES_URL}?q=is%3Aissue+label%3Alve`;

export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}
