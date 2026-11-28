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

/** 类型的英文显示名（数据里始终存中文键，界面按语言显示）。 */
export const TYPE_EN: Record<VulnType, string> = {
  默认密码: "Default credentials",
  弱口令: "Weak password",
  信息泄露: "Information disclosure",
  逻辑洞: "Logic flaw",
  自欺欺人修复: "Self-deceiving fix",
  厂商迷惑行为: "Baffling vendor reply",
  误报: "False positive",
  其他: "Other",
};

/** 条目的英文译文（可选；没有时英文界面直接显示原文）。 */
export interface VulnTranslation {
  title?: string;
  product?: string;
  description?: string;
  reproduction?: string;
  vendorReply?: string;
}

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
  /** GitHub Issue URL；Issue 同步条目有值，站内审计条目为 null */
  issueUrl: string | null;
  /** ISO 8601 */
  createdAt: string;
  year: number;
  /** 对应的 GitHub Issue 编号（用于同步时保持 LVE 编号稳定）；审计与示例条目为 null */
  issueNumber: number | null;
  /** 是否为随站点附带的虚构示例条目 */
  example: boolean;
  /**
   * 条目来源：
   *  - issue：由 GitHub Issues 同步产生
   *  - audit：站内白盒审计写入，同步时永久保留，且已分配编号不会被新 Issue 复用
   */
  source: "issue" | "audit";
  /** 源码 permalink（审计条目指向精确到 commit 的 GitHub 文件位置）；Issue 同步条目为 null */
  sourceUrl: string | null;
  /** 可选的英文译文，仅用于展示 */
  en?: VulnTranslation;
}
