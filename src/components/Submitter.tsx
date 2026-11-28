import { ExternalLink } from "./ExternalLink";

/** 提交者：GitHub 头像 + 用户名。虚构示例条目不请求外部头像，只显示首字母。 */
export function Avatar({ handle, example = false, size = 24 }: { handle: string; example?: boolean; size?: number }) {
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.42)) }} aria-hidden="true">
      {handle.slice(0, 1).toUpperCase()}
      {!example && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`https://github.com/${encodeURIComponent(handle)}.png?size=${size * 2}`}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
        />
      )}
    </span>
  );
}

export function Submitter({ handle, example = false, size = 24, link = true }: { handle: string; example?: boolean; size?: number; link?: boolean }) {
  const inner = (
    <>
      <Avatar handle={handle} example={example} size={size} />
      <span className="truncate font-mono text-xs">{handle}</span>
    </>
  );
  if (!link || example) return <span className="inline-flex max-w-full items-center gap-2 text-muted">{inner}</span>;
  return (
    <ExternalLink href={`https://github.com/${encodeURIComponent(handle)}`} className="inline-flex max-w-full items-center gap-2 text-muted no-underline hover:text-neon">
      {inner}
    </ExternalLink>
  );
}
