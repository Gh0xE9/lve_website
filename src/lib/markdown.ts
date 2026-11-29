import { Marked } from "marked";
import sanitizeHtml from "sanitize-html";

/** 同步解析残留的 [reference:N] 脚注，只在展示层去掉，不改数据含义。 */
export function scrubRefArtifacts(text: string): string {
  let out = text
    .replace(/\[reference:\d+\]/gi, "")
    .replace(/\[reference:\d+$/gi, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/[ \t]+$/g, "");
  // 脚注去掉后可能留下不成对的结尾 **，只清这个收尾，不改正文含义。
  const markers = out.match(/\*\*/g);
  if (markers && markers.length % 2 === 1) out = out.replace(/\*\*\s*$/, "").trimEnd();
  return out;
}

const ALLOWED_SCHEMES = new Set(["http:", "https:"]);

/** 只允许 http(s) 链接；顺带清掉 URL 末尾的 [reference:N] 残留。 */
export function sanitizeHref(href: string | null | undefined): string | null {
  if (!href) return null;
  const cleaned = scrubRefArtifacts(href.trim());
  if (!cleaned) return null;
  try {
    const url = new URL(cleaned);
    if (!ALLOWED_SCHEMES.has(url.protocol)) return null;
    if (!url.hostname) return null;
    return url.toString();
  } catch {
    return null;
  }
}

const markedSync = new Marked({
  async: false,
  gfm: true,
  breaks: true,
});

const ALLOWED_TAGS = [
  "p",
  "br",
  "strong",
  "em",
  "b",
  "i",
  "s",
  "del",
  "code",
  "pre",
  "blockquote",
  "ul",
  "ol",
  "li",
  "a",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "hr",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "sup",
  "sub",
  "img",
];

const SANITIZE: sanitizeHtml.IOptions = {
  allowedTags: ALLOWED_TAGS,
  allowedAttributes: {
    a: ["href", "title", "rel", "target"],
    img: ["src", "alt", "title"],
    th: ["align"],
    td: ["align"],
    code: ["class"],
  },
  allowedSchemes: ["http", "https"],
  allowedSchemesByTag: {
    a: ["http", "https"],
    img: ["http", "https"],
  },
  allowedSchemesAppliedToAttributes: ["href", "src"],
  allowProtocolRelative: false,
  transformTags: {
    h1: "h2",
    a: (_tag, attribs) => {
      const href = sanitizeHref(attribs.href);
      if (!href) return { tagName: "span", attribs: {} };
      return {
        tagName: "a",
        attribs: {
          href,
          rel: "noopener noreferrer",
          target: "_blank",
          ...(attribs.title ? { title: attribs.title } : {}),
        },
      };
    },
    img: (_tag, attribs) => {
      const src = sanitizeHref(attribs.src);
      if (!src) return { tagName: "span", attribs: {} };
      return {
        tagName: "img",
        attribs: {
          src,
          alt: attribs.alt ?? "",
          ...(attribs.title ? { title: attribs.title } : {}),
        },
      };
    },
  },
};

export function renderMarkdown(source: string, opts?: { inline?: boolean }): string {
  const text = scrubRefArtifacts(source).trim();
  if (!text) return "";
  const raw = opts?.inline ? markedSync.parseInline(text) : markedSync.parse(text);
  const html = typeof raw === "string" ? raw : "";
  return sanitizeHtml(html, SANITIZE);
}

/** 用于 Open Graph 等纯文本摘要：去掉标记后再截断。 */
export function markdownPlainText(source: string): string {
  const html = renderMarkdown(source);
  const plain = sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} });
  return plain.replace(/\s+/g, " ").trim();
}
