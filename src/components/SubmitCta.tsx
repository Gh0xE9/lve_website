import Link from "next/link";
import { getDict, lp, type Locale } from "@/lib/i18n";
import { SUBMIT_URL } from "@/lib/site";
import { ExternalLink } from "./ExternalLink";

/** 提交转化入口：详情页底部、列表空状态、首页底部、名人堂等复用。 */
export function SubmitCta({
  lang,
  title,
  body,
  empty = false,
  compact = false,
}: {
  lang: Locale;
  title?: string;
  body?: string;
  empty?: boolean;
  compact?: boolean;
}) {
  const t = getDict(lang).cta;
  return (
    <section
      aria-label={title ?? (empty ? t.emptyTitle : t.title)}
      className={`hero ${compact ? "px-5 py-5 sm:px-7" : "px-6 py-8 sm:px-10 sm:py-10"}`}
    >
      <div className="hero-shapes" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="hero-content flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <h2 className={`font-bold tracking-tight ${compact ? "text-lg" : "text-xl sm:text-2xl"}`}>{title ?? (empty ? t.emptyTitle : t.title)}</h2>
          <p className="mt-2 text-sm leading-6 text-white/80 sm:text-[15px]">{body ?? (empty ? t.emptyBody : t.body)}</p>
          <p className="mt-2 text-xs text-white/60">{t.note}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ExternalLink href={SUBMIT_URL} className="btn-on-hero">{t.button} ↗</ExternalLink>
          <Link href={lp(lang, "/scoring")} className="btn-hero">{t.rubric}</Link>
        </div>
      </div>
    </section>
  );
}
