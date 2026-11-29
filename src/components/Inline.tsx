import { Markdown } from "@/components/Markdown";

/** 行内 Markdown（加粗、代码、链接等），用于表格说明等短文本。 */
export function Inline({ text }: { text: string }) {
  return <Markdown text={text} inline />;
}
