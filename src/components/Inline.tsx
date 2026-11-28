/** 把文本里 `反引号` 包住的部分渲染为 <code>。 */
export function Inline({ text }: { text: string }) {
  const parts = text.split(/`([^`]+)`/g);
  return <>{parts.map((p, i) => (i % 2 ? <code key={i}>{p}</code> : p))}</>;
}
