/** 每次路由切换都会重新挂载：给内容一个克制的淡入上移。 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
