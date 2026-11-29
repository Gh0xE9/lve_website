/** 透明底像素标志：16×16 网格上的 L 字框，用 currentColor 适应亮暗主题。 */
const CELLS: Array<[number, number]> = [
  // 切角边框
  ...Array.from({ length: 12 }, (_, i) => [i + 2, 0] as [number, number]),
  ...Array.from({ length: 12 }, (_, i) => [i + 2, 15] as [number, number]),
  [1, 1], [14, 1], [1, 14], [14, 14],
  ...Array.from({ length: 12 }, (_, i) => [0, i + 2] as [number, number]),
  ...Array.from({ length: 12 }, (_, i) => [15, i + 2] as [number, number]),
  // L 字干
  ...Array.from({ length: 10 }, (_, i) => [4, i + 3] as [number, number]),
  ...Array.from({ length: 10 }, (_, i) => [5, i + 3] as [number, number]),
  // L 字底
  ...Array.from({ length: 8 }, (_, i) => [i + 4, 11] as [number, number]),
  ...Array.from({ length: 8 }, (_, i) => [i + 4, 12] as [number, number]),
];

export function LogoMark({ className, title = "LVE" }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="32"
      height="32"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
    >
      {title ? <title>{title}</title> : null}
      {CELLS.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="currentColor" />
      ))}
    </svg>
  );
}
