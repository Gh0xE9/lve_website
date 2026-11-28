import type { AnchorHTMLAttributes, ReactNode } from "react";

/** 所有外部链接统一走这里：target=_blank + rel=noopener noreferrer */
export function ExternalLink({
  href,
  children,
  ...rest
}: { href: string; children: ReactNode } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "target" | "rel">) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
    </a>
  );
}
