import { renderMarkdown } from "@/lib/markdown";

export function Markdown({
  text,
  className,
  inline = false,
}: {
  text: string;
  className?: string;
  inline?: boolean;
}) {
  const html = renderMarkdown(text, { inline });
  if (!html) return null;
  if (inline) {
    return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
  }
  const classes = ["prose-lve", className].filter(Boolean).join(" ");
  return <div className={classes} dangerouslySetInnerHTML={{ __html: html }} />;
}
