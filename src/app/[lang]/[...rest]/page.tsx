import { notFound } from "next/navigation";

/** 兜底：未匹配的路径在 [lang] 布局内渲染本地化 404。 */
export default function CatchAll() {
  notFound();
}
