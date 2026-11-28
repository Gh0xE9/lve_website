"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "首页", short: "首页" },
  { href: "/vulns", label: "漏洞库", short: "漏洞库" },
  { href: "/hall-of-fame", label: "名人堂", short: "名人堂" },
  { href: "/scoring", label: "评分标准", short: "评分" },
  { href: "/submit", label: "提交规范", short: "提交" },
  { href: "/about", label: "关于", short: "关于" },
];

export function NavLinks() {
  const path = usePathname();
  return (
    <ul className="shell flex flex-wrap gap-x-1 font-mono text-sm">
      {NAV.map((n) => {
        const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
        return (
          <li key={n.href}>
            <Link
              href={n.href}
              aria-current={active ? "page" : undefined}
              className={`block border-b-2 px-2.5 py-2.5 no-underline hover:text-neon sm:px-3 ${
                active ? "border-neon text-neon" : "border-transparent text-muted"
              }`}
            >
              <span className="sm:hidden">{n.short}</span>
              <span className="hidden sm:inline">{n.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
