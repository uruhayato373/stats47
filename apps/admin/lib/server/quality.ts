import "server-only";

import { datasetDir, datasetPath } from "../../../../config/datasets.mjs";

import { catalogAuditSummary } from "./catalog-audit";
import { contentOperations } from "./content-operations";
import { cached, fileExists, readJson, TTL, wrap, type Wrapped } from "./state-io";

/**
 * 品質キューの横断サマリ。**1 行 1 キュー**に揃えて「どこに欠陥が何件残っているか」だけ出す。
 *
 * ★大きい JSON の中身は返さない。integrity-audit は 110KB、remediation-queue は 240KB あり、
 *   全件を画面へ渡しても読めない。詳細は各 skill / CLI が担当で、ここは所在と残数を示す。
 * ★鮮度を必ず添える。structure-audit と chart-audit は生成が止まっており、
 *   古い数字を「現在の欠陥数」として読むと判断を誤る。
 */

export interface QualityQueue {
  key: string;
  label: string;
  /** 真実源のパス (画面に出して追跡できるようにする) */
  file: string;
  exists: boolean;
  generatedAt: string | null;
  /** 総件数 (対象の母数) */
  total: number | null;
  /** 未対応・欠陥の件数。null は「この観点では欠陥を数えていない」 */
  defects: number | null;
  defectLabel: string;
  detail: string;
  error?: string;
  /** 作り直すコマンド。null は保存した記録ではなく、画面を開くたびに計算する */
  rebuild: string | null;
  /** 作り直す担当 (週次レビューの監査名、または止まっている理由) */
  owner: string;
  /** 記事を母数にする監査で、記録の記事数と現行の記事数の差。比べられなければ null */
  articles: { recorded: number; current: number } | null;
}

/**
 * 監査ごとの作り直し方と担当。記録の中には書かれていないので、ここに 1 か所だけ置く。
 * `weekly:audits -- --only <名前>` の名前は .claude/scripts/management/weekly-audits/ のファイル名。
 */
const weekly = (name: string) => ({ rebuild: `npm run weekly:audits -- --only ${name}`, owner: `週次レビュー (${name})` });
const URL_AUDIT = `${datasetDir("site.link-audit")}/url-audit.json`;
const STOPPED = "停止中 (入力だったローカルの記事の写しを廃止)";
const REBUILD: Record<string, { rebuild: string | null; owner: string }> = {
  "content-operations": { rebuild: null, owner: "画面を開くたびに計算" },
  "catalog-audit": { rebuild: null, owner: "画面を開くたびに計算" },
  "public-urls": {
    rebuild: "npx tsx --tsconfig apps/web/tsconfig.json -r ./packages/ranking/src/scripts/setup-cli.js apps/web/scripts/audit-public-urls.ts --write",
    owner: "公開範囲を変えたとき (手動)",
  },
  "blog-remediation": weekly("blog-remediation"),
  "svg-lineage": weekly("blog-remediation"),
  "chart-provenance": weekly("blog-remediation"),
  "internal-link": weekly("internal-links"),
  "ranking-integrity": weekly("ranking-integrity"),
  provenance: weekly("provenance"),
  "structure-audit": { rebuild: "node .claude/scripts/blog/audit-article-structure.mjs --base contents/blog", owner: STOPPED },
  "chart-audit": { rebuild: "node .claude/scripts/blog/audit-chart-quality.mjs --base contents/blog", owner: STOPPED },
  "page-quality": { rebuild: "npm run state:pull -- page-quality", owner: "週次の自動検査 (quality-suite-weekly。結果は R2)" },
};

/** 現行の公開記事数。全 URL の検査の記録から読む (無ければ比べない) */
function currentArticleCount(): number | null {
  const file = URL_AUDIT;
  if (!fileExists(file)) return null;
  const n = readJson<{ byType?: { blog?: { total?: number } } }>(file).byType?.blog?.total;
  return typeof n === "number" ? n : null;
}

const Q = "data";

/** 監査の記録のうち、この画面が読む項目。記録ごとに持つ項目が違うので、どれも無いことがある */
interface QueueFile {
  generatedAt?: string;
  generated_at?: string;
  mode?: string;
  total?: number;
  checked?: number;
  defectCount?: number;
  totalLinks?: number;
  articles?: number;
  metricTotal?: number;
  needsWorkCount?: number;
  articlesScanned?: number;
  articlesViolating?: number;
  articlesWithCharts?: number;
  articlesWithErrors?: number;
  totalSvgs?: number;
  articlesDarkModeNonCompliant?: number;
  totals?: Record<string, number>;
  summary?: Record<string, number>;
  byStatus?: Record<string, number>;
  byVerdict?: Record<string, number>;
  byClass?: Record<string, number>;
  byType?: Record<string, { total?: number; broken?: number }>;
  violations?: { severity?: string; url?: string }[];
  results?: unknown[];
}

function q(
  key: string,
  label: string,
  file: string,
  defectLabel: string,
  extract: (d: QueueFile) => { generatedAt?: string | null; total?: number | null; defects?: number | null; detail?: string; articles?: number | null },
): QualityQueue {
  const base: QualityQueue = {
    ...REBUILD[key]!,
    articles: null,
    key,
    label,
    file,
    exists: fileExists(file),
    generatedAt: null,
    total: null,
    defects: null,
    defectLabel,
    detail: "",
  };
  if (!base.exists) return base;
  const r = wrap(() => extract(readJson<QueueFile>(file)));
  if (typeof r === "object" && r !== null && "error" in r) {
    return { ...base, error: (r as { error: string }).error };
  }
  return {
    ...base,
    generatedAt: r.generatedAt ?? null,
    total: r.total ?? null,
    defects: r.defects ?? null,
    detail: r.detail ?? "",
    articles: compareArticles(r.articles),
  };
}

function compareArticles(recorded: number | null | undefined): QualityQueue["articles"] {
  const current = recorded == null ? null : currentArticleCount();
  return recorded == null || current == null ? null : { recorded, current };
}

export function qualityQueues(): QualityQueue[] {
  const content = contentOperations();
  const contentQueue: QualityQueue =
    typeof content === "object" && content !== null && "error" in content
      ? {
          ...REBUILD["content-operations"]!,
          articles: null,
          key: "content-operations",
          label: "コンテンツ・参考文献展開SSOT",
          file: "SNS / note / Kindle / source inventory の各SSOT",
          exists: false,
          generatedAt: null,
          total: null,
          defects: null,
          defectLabel: "不整合",
          detail: "",
          error: content.error,
        }
      : {
          ...REBUILD["content-operations"]!,
          articles: null,
          key: "content-operations",
          label: "コンテンツ・参考文献展開SSOT",
          file: "SNS / note / Kindle / source inventory の各SSOT",
          exists: true,
          generatedAt: content.generatedAt,
          total:
            content.channels.reduce((sum, channel) => sum + channel.total, 0) +
            content.references.summary.productionUnits,
          defects:
            content.audit.errors +
            content.references.audit.findings.filter((finding) => finding.severity === "error")
              .length,
          defectLabel: "エラー",
          detail: `content warn ${content.audit.warnings} / reference ${content.references.audit.status}`,
        };
  return [
    contentQueue,
    q("public-urls", "公開URLの全件検査", URL_AUDIT, "是正", (d) => ({
      generatedAt: d.generatedAt,
      total: d.totals?.total ?? null,
      defects: d.totals?.fix ?? null,
      detail: `正常 ${d.totals?.ok ?? "-"} / 未検証 ${d.totals?.unverified ?? "-"}`,
    })),
    q(
      "blog-remediation",
      "ブログ品質 是正キュー",
      `${Q}/blog/remediation-queue.json`,
      "must-fix 未対応",
      (d) => ({
        generatedAt: d.generatedAt,
        total: d.summary?.total ?? null,
        defects: d.summary?.mustFixPending ?? null,
        detail: `pending ${d.summary?.pending ?? "-"} / done ${d.summary?.done ?? "-"}`,
      }),
    ),
    q(
      "svg-lineage",
      "ブログ SVG の系譜",
      `${Q}/blog/svg-lineage-queue.json`,
      "元データ消失",
      (d) => ({
        generatedAt: d.generatedAt,
        total: d.total ?? null,
        defects: d.byStatus?.neither ?? null,
        detail: `both ${d.byStatus?.both ?? "-"} / jsonOnly ${d.byStatus?.jsonOnly ?? "-"}`,
      }),
    ),
    q(
      "chart-provenance",
      "チャート出典 (再取得可能性)",
      `${Q}/blog/chart-provenance-queue.json`,
      "欠陥",
      (d) => ({
        generatedAt: d.generatedAt,
        total: d.checked ?? null,
        defects: d.defectCount ?? null,
        detail: Object.entries(d.byVerdict ?? {})
          .map(([k, v]) => `${k} ${v}`)
          .join(" / "),
      }),
    ),
    q(
      "internal-link",
      "サイト内リンク",
      `${Q}/blog/internal-link-audit.json`,
      "リンク切れ",
      (d) => {
        const byType: Record<string, { total?: number; broken?: number }> = d.byType ?? {};
        const broken = Object.values(byType).reduce((s, v) => s + (v.broken ?? 0), 0);
        return {
          generatedAt: d.generatedAt,
          total: d.totalLinks ?? null,
          defects: broken,
          articles: d.articles ?? null,
          detail: Object.entries(byType)
            .map(([k, v]) => `${k} ${v.broken ?? 0}/${v.total ?? 0}`)
            .join(" / "),
        };
      },
    ),
    q(
      "ranking-integrity",
      "ランキング整合性",
      `${Q}/ranking/integrity-audit.json`,
      "欠落",
      (d) => ({
        generatedAt: d.generatedAt,
        total: d.totals?.activeKeys ?? null,
        defects:
          (d.totals?.itemMissing ?? 0) +
          (d.totals?.valuesMissing ?? 0) +
          (d.totals?.yearMismatch ?? 0),
        detail: `item ${d.totals?.itemMissing ?? 0} / values ${d.totals?.valuesMissing ?? 0} / year ${d.totals?.yearMismatch ?? 0}`,
      }),
    ),
    q(
      "provenance",
      "データ出典・再現性",
      `${Q}/provenance/queue.json`,
      "要対応",
      (d) => ({
        generatedAt: d.generatedAt,
        total: d.metricTotal ?? null,
        defects: d.needsWorkCount ?? null,
        detail: Object.entries(d.byClass ?? {})
          .map(([k, v]) => `${k} ${v}`)
          .join(" / "),
      }),
    ),
    q(
      "structure-audit",
      "記事構造 (source-link 配置)",
      `${Q}/blog/structure-audit.json`,
      "違反記事",
      (d) => ({
        generatedAt: d.generatedAt,
        total: d.articlesScanned ?? null,
        defects: d.articlesViolating ?? null,
        articles: d.articlesScanned ?? null,
        detail: "",
      }),
    ),
    q(
      "chart-audit",
      "チャート SVG 品質",
      `${Q}/blog/chart-audit.json`,
      "エラー記事",
      (d) => ({
        generatedAt: d.generatedAt,
        total: d.articlesWithCharts ?? null,
        defects: d.articlesWithErrors ?? null,
        detail: `SVG ${d.totalSvgs ?? "-"} / darkMode 非準拠 ${d.articlesDarkModeNonCompliant ?? "-"}`,
      }),
    ),
    q(
      "page-quality",
      "ページ品質 (肥大化・重複・速度)",
      `${Q}/page-quality/metrics/latest.json`,
      "違反ページ",
      (d) => {
        const violations = Array.isArray(d.violations) ? d.violations : [];
        const errorUrls = new Set(
          violations.filter((v) => v.severity === "error").map((v) => v.url)
        );
        return {
          generatedAt: d.generated_at,
          total: Array.isArray(d.results) ? d.results.length : null,
          defects: errorUrls.size,
          detail: `${d.mode ?? "-"} / warning ${violations.length - errorUrls.size} 件。詳細は /site/page-audit`,
        };
      },
    ),
    catalogAuditQueue(),
  ];
}

/**
 * ThemeCatalog は state ファイルを持たない (data/themes/catalogs/ の JSON SSOT を毎回検証する)。
 * `q()` はファイル読み取り前提のため、他の live 計算キュー (content-operations) と同じ
 * 直接構築パターンにする。
 */
function catalogAuditQueue(): QualityQueue {
  const summary = catalogAuditSummary();
  return {
    ...REBUILD["catalog-audit"]!,
    articles: null,
    key: "catalog-audit",
    label: "テーマカタログ完全性 (選定根拠・HARM)",
    file: `${datasetDir("themes.catalogs")}/ (JSON SSOT)`,
    exists: true,
    generatedAt: null,
    total: summary.themeCount,
    defects: summary.totalErrorCount,
    defectLabel: "error",
    detail: `warning ${summary.totalWarnCount} 件 / HARM該当 ${summary.harmThemes.length} テーマ。詳細は /data/catalog-audit`,
  };
}

export interface QualitySummary {
  queues: QualityQueue[];
  /** 欠陥が 1 件以上あるキューの数 (見出しの要約に使う) */
  queuesWithDefects: number;
}

export function qualitySummary(): QualitySummary {
  return cached("quality", TTL.daily, () => {
    const queues = qualityQueues();
    return {
      queues,
      queuesWithDefects: queues.filter((x) => (x.defects ?? 0) > 0).length,
    };
  });
}

/** R2 配信データの鮮度 (audit-r2-freshness.mjs が書く data/ci/r2-freshness.json の画面で使う部分) */
export interface R2FreshnessRow {
  key: string;
  status: string;
  ageDays: number | null;
  maxAgeDays: number | null;
  why: string | null;
}
export interface R2Freshness {
  generatedAt: string | null;
  rows: R2FreshnessRow[];
  problemCount: number;
}

interface R2FreshnessFile {
  generatedAt?: string;
  results?: Array<{ key: string; status?: string; error?: string | null; ageDays?: number | null; maxAgeDays?: number | null; why?: string }>;
}

export function r2Freshness(): Wrapped<R2Freshness> {
  return wrap(() => {
    const d = readJson<R2FreshnessFile>(datasetPath("ci.health"));
    const rows = (d.results ?? []).map((r) => ({
      key: r.key,
      status: r.status ?? (r.error ? "error" : "unknown"),
      ageDays: r.ageDays ?? null,
      maxAgeDays: r.maxAgeDays ?? null,
      why: r.why ?? null,
    }));
    return { generatedAt: d.generatedAt ?? null, rows, problemCount: rows.filter((r) => r.status !== "fresh").length };
  });
}

export type { Wrapped };
