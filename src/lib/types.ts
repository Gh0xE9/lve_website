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
  /** Dumbness Score, 1-10 */
  dumbnessScore: number;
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
