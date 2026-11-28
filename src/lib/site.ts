export const SITE_NAME = "LVE";
export const TEMPLATE_FILE = "lve-submission.yml";

/** owner/name of the GitHub repo that hosts the submission Issues. */
export const REPO = (process.env.NEXT_PUBLIC_LVE_REPO || "Gh0xE9/lve_website").trim();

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
