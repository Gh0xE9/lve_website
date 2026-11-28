/**
 * LVE Dumbness Scoring System (DS v1.0)
 *
 * 反向严重度：CVSS 衡量“这个洞有多危险”，DS 衡量“这个洞有多没价值”。
 * 六项指标各有若干离散等级和“弱智分”，相加得到总分 S，再按公式映射为 1–10 的 DS（越高越弱智）。
 * 纯函数、无依赖：网站页面和同步脚本共用同一份定义。
 */

export const DS_VERSION = "1.0";

export const METRIC_KEYS = ["PR", "IM", "EX", "PB", "VB", "FP"] as const;
export type MetricKey = (typeof METRIC_KEYS)[number];
export type DsMetrics = Record<MetricKey, string>;

export interface Level {
  code: string;
  label: string;
  /** 弱智分：越高越没价值 */
  points: number;
  /** 通俗解释（详情页“为什么弱智”里直接引用） */
  why: string;
  labelEn: string;
  whyEn: string;
}

export interface Metric {
  key: MetricKey;
  name: string;
  en: string;
  question: string;
  nameEn: string;
  questionEn: string;
  levels: Level[];
}

export const METRICS: Metric[] = [
  {
    key: "PR",
    name: "前置条件 / 所需权限",
    en: "Precondition",
    question: "利用这个洞之前，攻击者得先拥有什么？",
    nameEn: "Precondition / Required privilege",
    questionEn: "What must an attacker already have before using this?",
    levels: [
      { code: "N", label: "无需任何前置条件", points: 0, why: "匿名即可触发，这是真洞的标配，这一项不扣分。", labelEn: "No precondition", whyEn: "Triggers anonymously — the hallmark of a real bug, so no penalty." },
      { code: "U", label: "需要普通账号", points: 1, why: "需要先登录一个普通账号，略有门槛。", labelEn: "Ordinary account required", whyEn: "You must log in as a regular user first — a small hurdle." },
      { code: "A", label: "需要已是管理员 / 最高权限", points: 3, why: "你已经是管理员了，还要“提权”成管理员——相当于在自己家里给自己开门。", labelEn: "Already admin / highest privilege", whyEn: "You are already an admin and still want to “escalate” to admin — like unlocking your own front door." },
      { code: "L", label: "需要本机或物理接触", points: 3, why: "得先坐到服务器前面，或者已经拿到了本机 shell。", labelEn: "Local or physical access", whyEn: "You must already sit at the server or hold a local shell." },
      { code: "S", label: "需要受害者自己攻击自己", points: 5, why: "攻击者和受害者是同一个人，只能自己对自己下手（典型的 Self-XSS）。", labelEn: "Victim attacks themselves", whyEn: "Attacker and victim are the same person; you can only hit yourself (classic self-XSS)." },
    ],
  },
  {
    key: "IM",
    name: "实际影响",
    en: "Real Impact",
    question: "就算触发成功，现实里到底会发生什么？",
    nameEn: "Real impact",
    questionEn: "If it works, what actually happens in the real world?",
    levels: [
      { code: "M", label: "真实但轻微的影响", points: 0, why: "确实会造成可见影响，只是不大，这一项不扣分。", labelEn: "Real but minor impact", whyEn: "A visible effect does happen, just a small one — no penalty." },
      { code: "T", label: "仅理论上可能", points: 2, why: "需要好几个不太可能同时成立的条件串起来，才可能产生影响。", labelEn: "Theoretical only", whyEn: "Needs several unlikely conditions to line up before any impact is possible." },
      { code: "D", label: "仅影响测试 / 调试数据", points: 3, why: "只影响测试环境、示例或调试数据，生产数据毫发无伤。", labelEn: "Test / debug data only", whyEn: "Only touches test environments, samples or debug data; production data is unharmed." },
      { code: "S", label: "仅影响自己", points: 4, why: "只会影响操作者自己的账号或数据，别人一根汗毛都碰不到。", labelEn: "Affects only yourself", whyEn: "Only affects the operator’s own account or data; nobody else is touched." },
      { code: "N", label: "没有任何安全影响", points: 5, why: "没有机密性、完整性、可用性上的任何变化，把它当“漏洞”报出来就是最大的影响。", labelEn: "No security impact at all", whyEn: "No change to confidentiality, integrity or availability — filing it as a “vulnerability” is the biggest impact." },
    ],
  },
  {
    key: "EX",
    name: "默认生产配置下的可达性",
    en: "Exploitability",
    question: "在项目的默认生产配置里，这条路走得通吗？",
    nameEn: "Reachability in default production config",
    questionEn: "In the project’s default production config, does this path even work?",
    levels: [
      { code: "D", label: "默认生产配置即可触发", points: 0, why: "开箱即用的生产配置就能触发，这一项不扣分。", labelEn: "Triggers in default production config", whyEn: "Works in the out-of-the-box production setup — no penalty." },
      { code: "C", label: "需要非默认配置", points: 1, why: "得有人先手动改成特定配置才能触发。", labelEn: "Needs a non-default config", whyEn: "Someone must first change the configuration by hand." },
      { code: "G", label: "仅在 DEBUG / 开发模式", points: 3, why: "只有打开 DEBUG 或开发模式才存在，而文档明确说过不要在生产里开。", labelEn: "DEBUG / dev mode only", whyEn: "Exists only with DEBUG or dev mode on, which the docs say never to enable in production." },
      { code: "L", label: "仅监听本机 / 仅示例配置", points: 3, why: "只出现在只监听 127.0.0.1 的服务或“仅供示例”的配置文件里。", labelEn: "Localhost / sample config only", whyEn: "Only appears in a service bound to 127.0.0.1 or in a “for example only” config file." },
      { code: "X", label: "根本不可达（测试代码 / 死代码）", points: 5, why: "代码根本不会进入生产构建，或者永远不会被执行。", labelEn: "Unreachable (test code / dead code)", whyEn: "The code never ships in a production build, or can never execute." },
    ],
  },
  {
    key: "PB",
    name: "公开程度 / 设计如此",
    en: "Publicity",
    question: "这件事是不是本来就摆在明面上？",
    nameEn: "Publicity / by design",
    questionEn: "Was this already out in the open?",
    levels: [
      { code: "N", label: "非公开、无文档", points: 0, why: "文档和页面里都没提过，这一项不扣分。", labelEn: "Not public, undocumented", whyEn: "Nobody has mentioned it in docs or pages — no penalty." },
      { code: "D", label: "文档里写着", points: 2, why: "官方文档已经写明了，你只是把文档念了一遍。", labelEn: "Written in the docs", whyEn: "The official docs already say so; you merely read the docs aloud." },
      { code: "F", label: "设计如此（官方当 feature）", points: 3, why: "这是项目的既定行为，官方认为它就是功能。", labelEn: "By design (official “feature”)", whyEn: "Established project behavior that the vendor considers a feature." },
      { code: "P", label: "本来就公开摆在明面", points: 4, why: "仓库是公开的、版本号写在首页、口令印在 README 里——它从来就不是秘密。", labelEn: "Openly public all along", whyEn: "The repo is public, the version is on the homepage, the password is in the README — it was never a secret." },
    ],
  },
  {
    key: "VB",
    name: "厂商 / 维护者行为",
    en: "Vendor Behavior",
    question: "项目方是怎么回应的？",
    nameEn: "Vendor / maintainer behavior",
    questionEn: "How did the project respond?",
    levels: [
      { code: "N", label: "正常 / 无回复 / 不适用", points: 0, why: "没有额外的迷惑行为，这一项不扣分。", labelEn: "Normal / no reply / n.a.", whyEn: "No extra baffling behavior — no penalty." },
      { code: "W", label: "回复“符合预期 / 不修”", points: 1, why: "维护者回复“符合预期”或“won't fix”。", labelEn: "Replied “works as intended / won’t fix”", whyEn: "The maintainer answered “works as expected” or “won’t fix”." },
      { code: "B", label: "迷惑回复", points: 3, why: "回复自相矛盾、答非所问，或者承诺 2031 年重构时再考虑。", labelEn: "Baffling reply", whyEn: "A self-contradictory or off-topic answer, or a promise to reconsider in the 2031 rewrite." },
      { code: "H", label: "自欺欺人式“修复”", points: 4, why: "把按钮藏起来、改改文案、把 bug 改叫 feature，就宣布“已彻底修复”。", labelEn: "Self-deceiving “fix”", whyEn: "Hid a button, reworded a label, or renamed the bug a feature — then declared it “fully fixed”." },
    ],
  },
  {
    key: "FP",
    name: "误报因子",
    en: "False-positive Factor",
    question: "这条“发现”本身是真的吗？",
    nameEn: "False-positive factor",
    questionEn: "Is the “finding” itself even true?",
    levels: [
      { code: "R", label: "真实发现", points: 0, why: "发现本身是真实存在的，这一项不扣分。", labelEn: "Real finding", whyEn: "The finding itself is real — no penalty." },
      { code: "P", label: "确有其事但被严重夸大", points: 1, why: "事情是真的，但描述或评级被夸大得离谱。", labelEn: "Real but wildly exaggerated", whyEn: "It happened, but the description or rating is blown wildly out of proportion." },
      { code: "F", label: "彻头彻尾的误报", points: 4, why: "扫描器或审计工具看走了眼，所谓的“发现”根本不成立。", labelEn: "Outright false positive", whyEn: "The scanner or audit tool got it wrong; the “finding” doesn’t hold up at all." },
    ],
  },
];

export const MAX_POINTS = METRICS.reduce((s, m) => s + Math.max(...m.levels.map((l) => l.points)), 0);

export function getMetric(key: MetricKey): Metric {
  return METRICS.find((m) => m.key === key) as Metric;
}

export function findLevel(key: MetricKey, code: string): Level | undefined {
  return getMetric(key).levels.find((l) => l.code === code);
}

export function isDsMetrics(x: unknown): x is DsMetrics {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  return METRIC_KEYS.every((k) => typeof o[k] === "string" && !!findLevel(k, o[k] as string));
}

export function totalPoints(m: DsMetrics): number {
  return METRIC_KEYS.reduce((s, k) => s + (findLevel(k, m[k])?.points ?? 0), 0);
}

/** DS = min(10, 1 + ⌊S / 2⌋) */
export function pointsToDs(points: number): number {
  return Math.min(10, 1 + Math.floor(Math.max(0, points) / 2));
}

export function computeDs(m: DsMetrics): { points: number; ds: number } {
  const points = totalPoints(m);
  return { points, ds: pointsToDs(points) };
}

/** `DS:1.0/PR:A/IM:N/EX:D/PB:F/VB:W/FP:R` */
export function formatVector(m: DsMetrics): string {
  return `DS:${DS_VERSION}/` + METRIC_KEYS.map((k) => `${k}:${m[k]}`).join("/");
}

export function parseVector(v: string): DsMetrics | null {
  const parts = v.trim().split("/");
  if (parts[0] !== `DS:${DS_VERSION}`) return null;
  const out: Partial<DsMetrics> = {};
  for (const p of parts.slice(1)) {
    const [k, c] = p.split(":");
    if ((METRIC_KEYS as readonly string[]).includes(k) && c) out[k as MetricKey] = c;
  }
  return isDsMetrics(out) ? out : null;
}

/** Issue Form 下拉选项文本：`A - 需要已是管理员 / 最高权限 / Already admin / highest privilege` */
export function optionText(l: Level): string {
  return `${l.code} - ${l.label} / ${l.labelEn}`;
}

/** 从下拉选项文本（或单个字母）中取出等级代码 */
export function parseOptionCode(text: string): string | null {
  const m = text.trim().match(/^([A-Z])(?:\s*[-—–:：]|$)/);
  return m ? m[1] : null;
}

/** 总分 → DS 对照表 */
export const DS_TABLE: Array<{ from: number; to: number | null; ds: number }> = Array.from({ length: 10 }, (_, i) => ({
  from: i * 2,
  to: i === 9 ? null : i * 2 + 1,
  ds: i + 1,
}));

export interface WorkedExample {
  title: string;
  note: string;
  titleEn: string;
  noteEn: string;
  metrics: DsMetrics;
}

export const WORKED_EXAMPLES: WorkedExample[] = [
  {
    title: "开源后台出厂口令 admin / admin，README 里写得清清楚楚",
    note: "口令确实能登录，所以影响和可达性都不扣分；但它本来就印在 README 里，公开程度扣满。",
    titleEn: "Open-source admin ships with admin / admin, spelled out in the README",
    noteEn: "The login really works, so impact and reachability cost nothing; but it is printed in the README, so publicity is maxed.",
    metrics: { PR: "N", IM: "M", EX: "D", PB: "P", VB: "W", FP: "R" },
  },
  {
    title: "要先是管理员，才能把自己提升为管理员",
    note: "前置条件扣 3，毫无影响扣 5，官方又说是设计如此扣 3，维护者回一句“符合预期”再扣 1。",
    titleEn: "You must be an admin to promote yourself to admin",
    noteEn: "Precondition costs 3, zero impact costs 5, “by design” costs 3, and a “works as expected” reply adds 1.",
    metrics: { PR: "A", IM: "N", EX: "D", PB: "F", VB: "W", FP: "R" },
  },
  {
    title: "Self-XSS：弹窗只会弹给自己，维护者说“下个版本把弹窗改得更友好”",
    note: "攻击者就是受害者，影响只限自己；迷惑回复再加 3 分。",
    titleEn: "Self-XSS: the popup only pops for yourself; maintainer says “we’ll make the popup friendlier next release”",
    noteEn: "Attacker is the victim and impact is limited to yourself; the baffling reply adds 3 more.",
    metrics: { PR: "S", IM: "S", EX: "D", PB: "N", VB: "B", FP: "R" },
  },
  {
    title: "扫描器报“静态目录可被未授权访问”，其实是公开的 logo.png",
    note: "没有任何影响，本来就公开，还是彻头彻尾的误报——三项一起扣。",
    titleEn: "Scanner flags “static directory accessible without auth” — it is the public logo.png",
    noteEn: "No impact, always public, and a flat-out false positive — three penalties at once.",
    metrics: { PR: "N", IM: "N", EX: "D", PB: "P", VB: "N", FP: "F" },
  },
  {
    title: "白盒审计发现“源代码泄露”——仓库本来就是公开的",
    note: "不可达、没影响、本来就公开、维护者回复迷惑，审计工具还把它当成了发现，几乎拿满分。",
    titleEn: "White-box audit finds “source code leak” — the repo has always been public",
    noteEn: "Unreachable, no impact, already public, a baffling reply, and the tool counted it as a finding — nearly a perfect score.",
    metrics: { PR: "N", IM: "N", EX: "X", PB: "P", VB: "B", FP: "P" },
  },
];
