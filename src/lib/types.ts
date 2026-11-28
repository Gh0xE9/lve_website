import type { DsMetrics } from "./scoring";

export const VULN_TYPES = [
  "默认密码",
  "弱口令",
  "信息泄露",
  "逻辑洞",
  "自欺欺人修复",
  "厂商迷惑行为",
  "误报",
  "其他",
] as const;

export type VulnType = (typeof VULN_TYPES)[number];

export interface Vulnerability {
  /** LVE-YYYY-NNNN */
  id: string;
  title: string;
  product: string;
  type: VulnType;
  /** Dumbness Score, 1-10（由六项指标按公式计算；维护者可用 ds:N 标签人工覆盖） */
  dumbnessScore: number;
  /** DS 向量，如 DS:1.0/PR:A/IM:N/EX:D/PB:F/VB:W/FP:R；旧格式条目为 null */
  dsVector: string | null;
  /** 六项指标的等级代码；旧格式条目为 null */
  metrics: DsMetrics | null;
  /** 六项指标的弱智分合计 S；旧格式条目为 null */
  dsPoints: number | null;
  /** 最终 DS 是否被维护者人工覆盖 */
  dsOverridden: boolean;
  description: string;
  reproduction: string | null;
  vendorReply: string | null;
  submitter: string;
  /** GitHub Issue URL；示例条目为空字符串 */
  issueUrl: string;
  /** ISO 8601 */
  createdAt: string;
  year: number;
  /** 对应的 GitHub Issue 编号（用于同步时保持 LVE 编号稳定）；示例条目为 null */
  issueNumber: number | null;
  /** 是否为随站点附带的虚构示例条目 */
  example: boolean;
}
