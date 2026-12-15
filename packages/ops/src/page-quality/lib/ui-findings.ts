/**
 * 週次 UI 検査の指摘を週をまたいで追跡し、未対応のものをバックログカードにする (純粋関数)。
 *
 * 検査 (quality-suite-weekly の page-quality job) → 起票 (UI-FIX-* カード) → 修正 (backlog-loop-daily) → 本番確認 (次の週次)
 * を 1 本のループにするための状態。以前は検査結果が Issue に載るだけで、カードは人が手で起こしていた
 * (2026-09-23 の Claude の指摘 6 件のうち 4 件はカードにならないまま残った)。
 * 形は GSC カバレッジ是正キューと同じ。CLI の入口と、カード本文に書くコマンド・規約の文書のパスは呼ぶ側が渡す (UiCardRefs)。
 */
import type { AuditRun } from "../types";
import { UI_METRIC_KEYS } from "./ui-report";
import { datasetDir } from "../../../../../config/datasets.mjs";

/**
 * - pending: 未対応 (カードにする)
 * - fixed: develop で直した。本番へ出たあとの週次で消えていれば done、残っていれば pending に戻す
 * - done: 週次で観測されなくなった
 * - by-design: 直さないと判断した (理由 note 必須)。Claude の指摘は 28 日で見直す
 * - owner: オーナー判断や手動カードの担当 (card があればそのカードが開いている間だけ)
 */
export type UiFindingStatus = "pending" | "fixed" | "done" | "by-design" | "owner";

export interface ObservedFinding {
  /** machine: `machine|<url>|<metric>` (TEMPLATE_LEVEL_METRICS は `machine|<template>|<metric>`) / agent: `agent|<template>` */
  key: string;
  source: "machine" | "agent";
  template: string;
  url: string | null;
  metric_key: string | null;
  severity: string;
  detail: string;
}

export interface UiFinding extends ObservedFinding {
  status: UiFindingStatus;
  first_seen: string;
  last_seen: string;
  fixed_at: string | null;
  resolved_at: string | null;
  resolved_by: string | null;
  card: string | null;
  note: string;
}

export interface AgentFinding {
  template: string;
  device: string;
  severity: string;
  location: string;
  issue: string;
  suggestion: string;
}

export const CARD_PREFIX = "UI-FIX";
export const BATCH_DIR = datasetDir("page-quality.backlog-batches");
export const BATCH_SIZE = 10;
/** Claude の指摘は表現が週ごとに変わり同一性を判定できないので、by-design は期限付きにする */
export const AGENT_BY_DESIGN_TTL_DAYS = 28;
/** done の記録を残す期間。これより古いものは queue から落とす */
export const DONE_RETENTION_DAYS = 84;
/** main へのマージからデプロイ完了までの余裕。これより直前のマージは週次監査に間に合っていない扱い */
export const DEPLOY_LAG_MINUTES = 30;

const SEVERITY_RANK: Record<string, number> = { high: 3, error: 3, medium: 2, warning: 2, low: 1 };
const highestSeverity = (severities: readonly string[]) =>
  [...severities].sort((a, b) => (SEVERITY_RANK[b] ?? 0) - (SEVERITY_RANK[a] ?? 0))[0];

/**
 * 全URLを静的に見る表示の意味の検査。生成元 (テンプレート・カタログ・共通部品) を直せば全 URL が直るので、
 * URL ごとではなくページの種類 × 検査項目で 1 件にまとめる。URL ごとに積むと、初めて全件に掛けた
 * 2026-10-04 の週次で 3,312 件 (unit_symbol_mixing だけで 2,568 URL) になり、キューが 1.96MB に膨らんで
 * リポジトリ衛生の 1MB 上限を超えた。カードも 1,919 URL のうち 10 URL を抜き出すだけになっていた。
 */
export const TEMPLATE_LEVEL_METRICS = [
  "internal_jargon_terms",
  "unit_symbol_mixing",
  "abnormal_value_strings",
  "same_shop_ad_duplicates",
  "title_changed",
] as const;
/** まとめた指摘の detail に載せる URL の例の数。全件は週次 latest.json (R2) にある */
export const SAMPLE_URL_COUNT = 3;

const isTemplateLevel = (metric: string) => (TEMPLATE_LEVEL_METRICS as readonly string[]).includes(metric);

/** 週次の結果から、今週観測された UI の指摘を作る。Claude の指摘はページの種類ごとに 1 件へまとめる。 */
export function observeFindings(run: Pick<AuditRun, "violations">, agentFindings: readonly AgentFinding[]): ObservedFinding[] {
  const ui = run.violations.filter((v) => UI_METRIC_KEYS.includes(v.metric_key));
  const perUrl = ui
    .filter((v) => !isTemplateLevel(v.metric_key))
    .map<ObservedFinding>((v) => ({
      key: `machine|${v.url}|${v.metric_key}`,
      source: "machine",
      template: v.template,
      url: v.url,
      metric_key: v.metric_key,
      severity: v.severity,
      detail: `${v.metric_key} = ${v.actual} (閾値 ${v.operator} ${v.threshold})`,
    }));

  const groups = new Map<string, AuditRun["violations"]>();
  for (const v of ui.filter((x) => isTemplateLevel(x.metric_key))) {
    const key = `machine|${v.template}|${v.metric_key}`;
    groups.set(key, [...(groups.get(key) ?? []), v]);
  }
  const perTemplate = [...groups].map<ObservedFinding>(([key, items]) => {
    const [first] = items;
    const urls = items.map((v) => v.url).sort();
    const max = Math.max(...items.map((v) => v.actual));
    return {
      key,
      source: "machine",
      template: first.template,
      url: null,
      metric_key: first.metric_key,
      severity: highestSeverity(items.map((v) => v.severity)),
      detail: `${first.metric_key}: ${urls.length} URL (最大 ${max}、閾値 ${first.operator} ${first.threshold})。例: ${urls.slice(0, SAMPLE_URL_COUNT).join(" / ")}`,
    };
  });
  const machine = [...perUrl, ...perTemplate];

  const byTemplate = new Map<string, AgentFinding[]>();
  for (const f of agentFindings) byTemplate.set(f.template, [...(byTemplate.get(f.template) ?? []), f]);
  const agent = [...byTemplate].map<ObservedFinding>(([template, items]) => ({
    key: `agent|${template}`,
    source: "agent",
    template,
    url: null,
    metric_key: null,
    severity: highestSeverity(items.map((f) => f.severity)),
    detail: items.map((f) => `[${f.device}/${f.severity}] ${f.location}: ${f.issue} → ${f.suggestion}`).join("\n"),
  }));

  return [...machine, ...agent];
}

const daysBetween = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000;

/** develop で直した時刻より後に main へマージされ、週次監査までにデプロイが終わっているか。 */
export function isFixLive(fixedAt: string | null, mainDeployedAt: string | null, auditAt: string): boolean {
  if (!fixedAt || !mainDeployedAt) return false;
  const merged = Date.parse(mainDeployedAt);
  return merged > Date.parse(fixedAt) && merged <= Date.parse(auditAt) - DEPLOY_LAG_MINUTES * 60_000;
}

export interface SyncContext {
  today: string;
  /** 週次監査の実行時刻 (AuditRun.generated_at) */
  auditAt: string;
  /** origin/main の最新コミット時刻。取れなければ null (直したものは本番未反映として扱う) */
  mainDeployedAt: string | null;
  /** バックログに開いているカード ID */
  openCardIds: readonly string[];
  /** Claude の確認が今週実行されたか。されていなければ Claude の指摘は「消えた」と扱わない */
  agentReviewed: boolean;
  /**
   * 今週 Claude が確認したページ (`page_key`)。variants は数週で 1 巡するので、確認しなかったページの指摘は
   * 「消えた」と扱わない。未指定 (旧形式の記録) なら全ページを確認したとみなす。
   */
  agentReviewedPages?: readonly string[];
}

export interface SyncCounts {
  added: number;
  reopened: number;
  resolved: number;
  confirmedFixed: number;
}

/** 今週の観測を queue へ反映する。queue は新しい配列で返す (引数は変えない)。 */
export function syncFindings(
  queue: readonly UiFinding[],
  observed: readonly ObservedFinding[],
  ctx: SyncContext,
): { queue: UiFinding[]; counts: SyncCounts } {
  const counts: SyncCounts = { added: 0, reopened: 0, resolved: 0, confirmedFixed: 0 };
  const openCards = new Set(ctx.openCardIds);
  const reviewedPages = ctx.agentReviewedPages ? new Set(ctx.agentReviewedPages) : null;
  const seen = new Map(observed.map((o) => [o.key, o]));
  const reopen = (f: UiFinding, why: string): UiFinding => {
    counts.reopened += 1;
    return { ...f, status: "pending", fixed_at: null, resolved_at: null, resolved_by: null, card: null, note: why };
  };
  const resolve = (f: UiFinding, by: string): UiFinding => ({ ...f, status: "done", resolved_at: ctx.today, resolved_by: by });

  const next: UiFinding[] = [];
  for (const f of queue) {
    const o = seen.get(f.key);
    seen.delete(f.key);
    if (o) {
      const current: UiFinding = { ...f, ...o, last_seen: ctx.today };
      if (f.status === "done") next.push(reopen(current, `再発 (${ctx.today} の週次で再検出)`));
      else if (f.status === "fixed" && isFixLive(f.fixed_at, ctx.mainDeployedAt, ctx.auditAt)) {
        next.push(reopen(current, `修正の本番反映後も ${ctx.today} の週次で再検出 (前回: ${f.note})`));
      } else if (f.status === "owner" && (!f.card || !openCards.has(f.card))) {
        next.push(reopen(current, `担当カード ${f.card ?? "(無し)"} が開いていないまま ${ctx.today} の週次で再検出`));
      } else if (
        f.status === "by-design" &&
        f.source === "agent" &&
        f.resolved_at &&
        daysBetween(f.resolved_at, ctx.today) >= AGENT_BY_DESIGN_TTL_DAYS
      ) {
        next.push(reopen(current, `by-design から ${AGENT_BY_DESIGN_TTL_DAYS} 日経過したので見直す (前回: ${f.note})`));
      } else next.push(current);
      continue;
    }
    // 今週観測されなかった。Claude の確認が走っていない週・そのページを確認しなかった週は Claude の指摘を判定しない
    if (f.source === "agent" && (!ctx.agentReviewed || (reviewedPages && !reviewedPages.has(f.template)))) next.push(f);
    else if (f.status === "fixed") {
      counts.confirmedFixed += 1;
      next.push(resolve(f, "weekly-audit"));
    } else if (f.status === "owner" && f.card && openCards.has(f.card)) {
      next.push(f); // 手動カードが開いている間はそのカードに任せる
    } else if (f.status !== "done") {
      counts.resolved += 1;
      next.push(resolve(f, "not-observed"));
    } else if (f.resolved_at && daysBetween(f.resolved_at, ctx.today) > DONE_RETENTION_DAYS) {
      continue;
    } else next.push(f);
  }

  for (const o of seen.values()) {
    counts.added += 1;
    next.push({
      ...o,
      status: "pending",
      first_seen: ctx.today,
      last_seen: ctx.today,
      fixed_at: null,
      resolved_at: null,
      resolved_by: null,
      card: null,
      note: "",
    });
  }
  return { queue: next, counts };
}

/** バックログカードの対象のうち、まだ処理されていないもの (pending、または理由 note の無い処理)。 */
export function findUnhandled(queue: readonly UiFinding[], keys: readonly string[]): string[] {
  const byKey = new Map(queue.map((f) => [f.key, f]));
  return keys.filter((key) => {
    const f = byKey.get(key);
    if (!f || f.status === "done") return false; // 週次で消えたものは処理済み
    if (f.status === "pending") return true;
    return !f.note.trim();
  });
}

const cardSlug = (template: string) => template.toUpperCase().replace(/[^A-Z0-9]+/g, "-");
export const batchPath = (id: string) => `${BATCH_DIR}/${id}.txt`;

/** カード本文に書くコマンドと規約の文書のパス。置き場を知る呼ぶ側 (入口) が渡す。 */
export interface UiCardRefs {
  /** このキューを操作する CLI の起動コマンド */
  cli: string;
  /** 記事チャート SVG を振り分ける CLI の起動コマンド */
  planSvgFixCli: string;
  chartRule: string;
  uiComponentsRule: string;
  pageQualityRule: string;
}

export interface PlannedCard {
  id: string;
  /** カードの単位: 機械の指摘は検査項目、Claude の指摘はページの種類 */
  unit: string;
  keys: string[];
  /** error / high を含む。起票の枚数の上限の外に置く */
  critical: boolean;
  markdown: string;
}

/** この重さ以上を重大として扱う (SEVERITY_RANK) */
const CRITICAL_RANK = 3;
/** Claude の指摘のうち、カードにする最小の重さ。low だけのページは queue に残して様子を見る */
const AGENT_FILE_RANK = 2;
const rankOf = (f: UiFinding) => SEVERITY_RANK[f.severity] ?? 0;

/**
 * カードの単位。機械の指摘は同じ検査項目をページの種類をまたいで 1 枚にまとめる。直す場所は共通部品・テンプレート・
 * 生成元で、ページの種類ごとに分けると 1 つの部品の不具合が何枚ものカードになる (2026-11-30 の週は 17 枚)。
 * Claude の指摘は 1 件の中に別々の原因が混ざるので、ページの種類のままにする。
 */
const cardUnit = (f: UiFinding) => (f.source === "machine" && f.metric_key ? `CAUSE-${f.metric_key}` : f.template);

/** 起票の案を重い順に並べて返す。載せる枚数の上限と、閉じたカードとの照合は backlog-intake.cjs が持つ。 */
export function planUiCards({
  queue,
  openIds,
  today,
  screenshotBaseUrl,
  refs,
}: {
  queue: readonly UiFinding[];
  openIds: readonly string[];
  today: string;
  screenshotBaseUrl: string;
  refs: UiCardRefs;
}): PlannedCard[] {
  const pendingByUnit = new Map<string, UiFinding[]>();
  for (const f of queue) {
    if (f.status !== "pending" || (f.source === "agent" && rankOf(f) < AGENT_FILE_RANK)) continue;
    pendingByUnit.set(cardUnit(f), [...(pendingByUnit.get(cardUnit(f)) ?? []), f]);
  }
  const plans: Array<{ card: PlannedCard; rank: number; count: number; firstSeen: string }> = [];
  for (const [unit, findings] of pendingByUnit) {
    const prefix = `${CARD_PREFIX}-${cardSlug(unit)}-`;
    // 前方一致にしない: `UI-FIX-RANKING-` は variants のカード `UI-FIX-RANKING-OLD-2YEARS-<日付>` にも一致してしまう
    if (openIds.some((id) => id.startsWith(prefix) && /^\d{8}$/.test(id.slice(prefix.length)))) continue;
    const sorted = [...findings].sort((a, b) => rankOf(b) - rankOf(a) || a.key.localeCompare(b.key));
    const picked = sorted.slice(0, BATCH_SIZE);
    const id = `${prefix}${today.replaceAll("-", "")}`;
    plans.push({
      rank: rankOf(sorted[0]),
      count: findings.length,
      firstSeen: findings.map((f) => f.first_seen).sort()[0],
      card: {
        id,
        unit,
        keys: picked.map((f) => f.key),
        critical: rankOf(sorted[0]) >= CRITICAL_RANK,
        markdown: renderCard(id, unit, picked, findings.length, today, screenshotBaseUrl, refs),
      },
    });
  }
  return plans
    .sort((a, b) => b.rank - a.rank || b.count - a.count || a.firstSeen.localeCompare(b.firstSeen) || a.card.id.localeCompare(b.card.id))
    .map((p) => p.card);
}

const hasMetric = (findings: readonly UiFinding[], metric: string) =>
  findings.some((f) => f.metric_key === metric || f.key.endsWith(`|${metric}`));

/**
 * チャートの文字の指摘は、直し方が「部品を直す (agent)」と「作り直すだけ (スクリプト)」に分かれる。
 * 判断をカードの読み手に委ねず、振り分けの手順をカード本文に書く。正典: page-quality-standards.md
 */
export function chartFixGuide(findings: readonly UiFinding[], batchFile: string, refs: UiCardRefs): string[] {
  const lines: string[] = [];
  if (hasMetric(findings, "chart_text_issues")) {
    lines.push(
      `- **チャートの文字 (ページに描く D3 チャート・agent が直す)**: 指摘の \`svg[…]\` から部品 (\`packages/visualization/src/d3/components/*\`) を特定し、部品を直す。1 部品を直せば同じ部品を使う全ページが直るので、ページ単位で直さない。描画範囲の外へ出る文字は共通の仕組み (\`${refs.chartRule}\`) で収め、長いラベル (「1,400.0万」・47 都道府県名・6 系列の凡例) で描く回帰テストを足す。`
    );
  }
  if (hasMetric(findings, "blog_svg_text_issues")) {
    lines.push(
      `- **記事チャート SVG (振り分けてから直す)**: まず \`${refs.planSvgFixCli} @${batchFile}\` を実行する。` +
        "`regen-fixes` は生成器が既に正しく、R2 の SVG を作り直すだけで直る (コード変更なし)。R2 への反映はオーナー承認が要るので、出力された `gh workflow run regenerate-blog-svgs.yml …` を書いた `[実行:ユーザー]` カードを起票し、対象を `--mark-owner` で紐付ける。" +
        "`generator-fix` は `packages/svg-builder` の該当チャートを直し、長いラベルの fixture テストを足してから再実行して `regen-fixes` になることを確かめる (以降は同じ手順)。" +
        "`no-data` は data JSON が無く作り直せないので、手作業の brushup を依頼するカードを起票して `--mark-owner`。`clean` は既に直っているので `--mark-fixed`。"
    );
  }
  return lines;
}

/** 線の格子の指摘 (LINE-GRID-COLUMN-01)。ページごとの余白ではなく、パネルの並べ方 (部品) を直すことをカード本文に書く。 */
export function lineGridFixGuide(findings: readonly UiFinding[], refs: UiCardRefs): string[] {
  if (!hasMetric(findings, "line_grid_issues")) return [];
  return [
    "- **線の格子 (パネルの並べ方を直す)**: 指摘の `outside-grid` はパネルが格子の外にある (`gap-*`・`space-y-*` で空けて並べている等)、`mixed-cell` はパネルを含むセルが文章・見出しも直に持つ。" +
      "パネルを並べる所は `PanelGrid` / `PageSections` (`@/components/layout`) にし、文章・見出しはパネルと別のセルにする。右レールは格子の外で対象外。" +
      "`edge-double` は外枠の線 (ヘッダー下線・フッター上線・SidebarInset の outline) と本文の格子・右レールのカードの線が 1px ずれて 2 重に見える。`ShellColumn` の外枠 (p-0) と、Shell の右レールの外枠 (`SHELL_RAIL_FRAME_CLASS`) を確かめる。`rail-gap` は右レールと本文の間・右レールのカードや広告のセルの間に隙間が残っている (右レールは線だけで区切る)。" +
      `規約は \`${refs.uiComponentsRule}\` の「本文の列は 1 本の線の格子」。直したあと \`npm run ui-theme:line-grid -- <baseUrl>\` で描いた結果を確かめる。`,
  ];
}

/** 表示の意味の指摘 (SITE-DISPLAY-SEMANTICS-AUDIT-01)。定義単位で直すことをカード本文に書く。 */
const SEMANTIC_METRICS = [...TEMPLATE_LEVEL_METRICS, "small_text_count", "mobile_page_height"] as const;

export function semanticFixGuide(findings: readonly UiFinding[]): string[] {
  if (!SEMANTIC_METRICS.some((m) => hasMetric(findings, m))) return [];
  return [
    // 直し方の本文は規約の 1 か所に置く。カードごとに写すと backlog が 1 枚 1KB ずつ太る (2026-11-22)
    "- **表示の意味 (定義単位で直す)**: 箇所は週次 `latest.json` の `ui_findings`、全 URL は `violations`。直し方は `.claude/rules/page-quality-standards.md`「表示の意味の検査」の「直し方」。",
  ];
}

function renderCard(
  id: string,
  unit: string,
  findings: UiFinding[],
  total: number,
  today: string,
  screenshotBaseUrl: string,
  refs: UiCardRefs,
): string {
  const templates = [...new Set(findings.map((f) => f.template))];
  const metric = findings[0].source === "machine" ? findings[0].metric_key : null;
  const subject = metric ? `\`${metric}\` (${templates.join("・")})` : unit;
  const file = batchPath(id);
  const shots = templates
    .flatMap((template) =>
      ["mobile-390", "desktop-1440"].map(
        (device) => `[${template} ${device}](${screenshotBaseUrl}/state/page-quality/screenshots/latest/${template}-${device}.png)`,
      ),
    )
    .join(" / ");
  const target = (f: UiFinding) => {
    const head = f.source === "machine" ? `\`${f.key}\` — ${f.detail}` : `\`${f.key}\` (Claude の確認)`;
    const agentLines = f.source === "agent" ? f.detail.split("\n").map((line) => `    - ${line}`) : [];
    const reopened = f.note ? [`    - 経緯: ${f.note}`] : [];
    return [`  - ${head}`, ...agentLines, ...reopened];
  };
  return [
    `### [${id}] UI 是正: ${subject} の週次 UI 検査の指摘 ${findings.length} 件を直す`,
    "",
    `タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:${refs.cli} --assert-handled ${file}] [起票:${today}] [領域:サイト]`,
    "",
    `- **自動起票**: 対象 \`${file}\`・状態 \`${datasetDir("page-quality.findings")}/ui-findings-queue.json\`・正典 \`${refs.pageQualityRule}\`「UI 指摘のループ」。`,
    `- **スクショ (最新の週次)**: ${shots}。検査の詳細は \`${datasetDir("page-quality.metrics")}/LATEST.md\`。`,
    "- **対象**:",
    ...findings.flatMap(target),
    ...(total > findings.length ? [`  - (同じ検査項目の指摘は全部で ${total} 件。残りは queue にあり、原因を直せば次の週次で一緒に消える)`] : []),
    ...(metric
      ? ["- **まとめ方**: 同じ検査項目の指摘を 1 枚にした。まず共通の原因 (部品・テンプレート・生成元) を探し、原因が分かれるときは原因ごとに直して、key ごとに記録する。"]
      : []),
    ...chartFixGuide(findings, file, refs),
    ...lineGridFixGuide(findings, refs),
    ...semanticFixGuide(findings),
    "- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。",
    `- **記録**: 直した指摘は \`${refs.cli} --mark-fixed <key> --note "<何を変えたか>"\`、直さないと判断した指摘は \`--mark-by-design <key> --note "<理由>"\`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた \`[実行:対話]\` のカードを backlog に起票してから \`--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"\` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは \`@${file}\`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。`,
    "- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。",
    "- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。",
  ].join("\n");
}

/** 対応するカードが閉じた batch ファイル名。 */
export function staleBatchFiles(fileNames: readonly string[], openIds: readonly string[]): string[] {
  const open = new Set(openIds);
  return fileNames.filter((name) => name.startsWith(`${CARD_PREFIX}-`) && name.endsWith(".txt") && !open.has(name.slice(0, -4)));
}
