import Link from "next/link";
import { BugIcon, CalendarClockIcon, CircleAlertIcon, ListTodoIcon } from "lucide-react";

import { Cell, DataGrid, DataTable, Row, StatCard, StatusBadge, type Tone } from "@/components/admin-ui";
import { Grid, Section } from "@/components/layout-primitives";
import { ErrorNote, PageHeading } from "@/components/ops/primitives";
import { groupImprovementsByKpi } from "@/lib/improvements-by-kpi";
import { readKpiSummary, type KpiNode } from "@/lib/server/kpi";
import { hasError } from "@/lib/server/state-io";
import { TASK_SECTION, type WeeklyTask } from "@/lib/weekly-tasks";
import { Button, buttonVariants, Collapsible, CollapsibleContent, CollapsibleTrigger } from "@stats47/components";
import { todoBoard, type ImprovementRow, type LayerId, type Tier, type TodoBoard, type TodoCard } from "@/lib/server/todo";
import { datasetDir } from "../../../../config/datasets.mjs";

/**
 * TODO ボード (.claude/todo の読み取り専用ビュー・型 B: 一覧・キュー)。doboku-note の admin と同型:
 *
 * - **役割 (実行/計画/検証) は共通サイドバーの TODO 階層**が持つ。台帳は別ファイルで、
 *   週間・月間は backlog の部分集合ではなく pull されたコピー＝「行き先」であって絞り込みではない。
 * - **優先度・種類・待ちの理由は一覧の上の絞り込み**に置く。backlog カードの属性でしかない
 *   (他層には存在しない) ため。層は URL のパス (LAYER_PATH)、絞り込みは searchParams に載せる (リンクで共有できる):
 *   t=優先度 / k=種類 / w=待ちの理由 (none = 待ちなし)。実行タグは自動処理の内部契約で、読者向け分類には使わない。
 * - 年間計画 (/plan/year) は月見出しごとに表を分け、期日と待ちの理由を出す (時期・観測を待つカードの置き場)。
 * - 件数は**自分以外の絞り込みを当てた集合**で数える (押した先が 0 件になる導線に件数を出さない)。
 * - 読み取り専用。編集は vscode リンクで元ファイルを開く (排他 writer 契約を画面から崩さない)。
 */

/** 絞り込みのクエリ。f は層 (URL のパスで表し、クエリには出さない) */
/** id はカード 1 枚だけを表示する (領域の概要などからのリンク)。絞り込みを押すと外れる */
export type TodoQuery = { t?: string; k?: string; w?: string; id?: string };
type Query = TodoQuery & { f?: LayerId };

/**
 * 層ごとの URL (領域 id = URL の先頭)。計画の層は計画の領域、効果の判定待ちは戦略の領域に置く。
 */
export const LAYER_PATH: Record<LayerId, string> = {
  weekly: "/plan/week",
  monthly: "/plan/month",
  annual: "/plan/year",
  backlog: "/plan/backlog",
  improvements: "/strategy/effects",
};
type TierKey = Tier | "none";

const TIERS: { key: TierKey; label: string; tone: Tone }[] = [
  { key: "high", label: "高", tone: "bad" },
  { key: "mid", label: "中", tone: "warn" },
  { key: "low", label: "低", tone: "good" },
  { key: "hold", label: "判断待ち", tone: "info" },
  { key: "none", label: "未設定", tone: "neutral" },
];
const TIER_ORDER = new Map(TIERS.map((t, i) => [t.key, i]));

const LAYER_TITLES: Record<LayerId, string> = {
  backlog: "やること（未着手）",
  annual: "計画 — 年間",
  weekly: "計画 — 今週",
  monthly: "計画 — 今月",
  improvements: "効果の判定待ち",
};

const LAYER_HINTS: Record<LayerId, string> = {
  backlog: "未完了タスクの全量を持つマスタ・唯一の起票先",
  annual: "時期や判定日が来るまで着手できないカードを月ごとに置いた計画。週次・月次の計画が期日で引く",
  weekly: "バックログから今週実行する項目を選んだ計画",
  monthly: "バックログから選んだ今月の重点とゴール",
  improvements: "実装を終え、効いたかどうかの判定日を待つ施策。KPI ごとに束ねる (やること = 未着手の作業とは別の台帳)",
};

const LINK = "font-medium underline-offset-4 hover:underline";

const tierKey = (c: TodoCard): TierKey => c.tier ?? "none";

/** 待ちの理由の絞り込みで「待ちなし (いま着手できる)」を表すキー */
const NO_WAIT = "none";
/** 承認はオーナーが週次レビューでまとめて可否を出すので目立たせる。ほかは人の操作・決定・時間を待つ */
const WAIT_TONE: Record<string, Tone> = { 承認: "warn", ログイン: "info", 判断: "info" };

const isOverdue = (c: { due: string | null }, today: string) => c.due !== null && c.due < today;

/** vscode://file/<abs>:<line> (Windows パスは / へ正規化) */
function editorHref(abs: string, line: number) {
  return "vscode://file/" + abs.split("\\").join("/") + ":" + line;
}

/** いまの絞り込みを保ったまま一部だけ差し替えた href。層 (f) はパスに、空値はパラメータごと落とす。 */
function href(q: Query, patch: Partial<Query>): string {
  const { f, ...rest } = { ...q, ...patch };
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(rest)) if (v) p.set(k, v);
  const s = p.toString();
  const path = LAYER_PATH[f ?? "backlog"];
  return s ? `${path}?${s}` : path;
}

/** 待ちの理由ごとの枚数。1 枚が複数の理由を持てるので countBy と別に数える (待ちなしは NO_WAIT) */
function countWaits(cards: TodoCard[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const c of cards) {
    for (const w of c.waits.length ? c.waits : [NO_WAIT]) m.set(w, (m.get(w) ?? 0) + 1);
  }
  return m;
}

function countBy(cards: TodoCard[], pick: (c: TodoCard) => string | null): Map<string, number> {
  const m = new Map<string, number>();
  for (const c of cards) {
    const k = pick(c);
    if (k) m.set(k, (m.get(k) ?? 0) + 1);
  }
  return m;
}

/** 絞り込みの 1 軸 (リンクのボタン列)。active=null が「すべて」(その軸の解除)。 */
function Facet({
  title,
  param,
  now,
  active,
  total,
  items,
}: {
  title: string;
  param: keyof Query;
  now: Query;
  active: string | null;
  total: number;
  items: { key: string; label: string; count: number }[];
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-muted-foreground">{title}</span>
      <Link href={href(now, { [param]: undefined })} className={buttonVariants({ variant: !active ? "default" : "outline", size: "sm" })}>
        すべて ({total})
      </Link>
      {items.map((it) => (
        <Link key={it.key} href={href(now, { [param]: it.key })} className={buttonVariants({ variant: active === it.key ? "default" : "outline", size: "sm" })}>
          {it.label} ({it.count})
        </Link>
      ))}
    </div>
  );
}

function getExecutorStatus(executor: string | null) {
  if (executor === "対話") return { label: "確認が必要", tone: "warn" as const };
  if (executor === "ユーザー" || executor === "windows" || executor === "別環境") {
    return { label: "外部作業あり", tone: "info" as const };
  }
  return null;
}

/** カードのタイトル・状態バッジ・詳細 (本文は Collapsible で開く) */
function TodoCardCell({ c, today }: { c: TodoCard; today: string }) {
  const overdue = isOverdue(c, today);
  const executorStatus = getExecutorStatus(c.executor);
  return (
    <div className="flex flex-col gap-1.5">
      <a href={editorHref(c.abs, c.line)} className={LINK} title={`${c.path}:${c.line} を VS Code で開く`}>
        {c.title}
      </a>
      <div className="flex flex-wrap items-center gap-1.5">
        {c.kind ? <StatusBadge tone={c.kind === "不具合" ? "bad" : "neutral"}>{c.kind}</StatusBadge> : null}
        {executorStatus ? <StatusBadge tone={executorStatus.tone}>{executorStatus.label}</StatusBadge> : null}
        {c.waits.map((w) => (
          <StatusBadge key={w} tone={WAIT_TONE[w] ?? "neutral"}>
            {w}待ち
          </StatusBadge>
        ))}
        {c.wip ? <StatusBadge tone="info">進行中</StatusBadge> : null}
        {c.codex ? <StatusBadge tone="info">Codex</StatusBadge> : null}
        {overdue ? <StatusBadge tone="bad">期日超過</StatusBadge> : null}
        {!c.id && c.layer === "backlog" ? <StatusBadge tone="warn">ID なし</StatusBadge> : null}
      </div>
      {c.body ? (
        <Collapsible className="flex flex-col gap-1.5">
          <CollapsibleTrigger render={<Button variant="ghost" size="sm" className="self-start" />}>詳細</CollapsibleTrigger>
          <CollapsibleContent className="flex flex-col gap-1.5">
            {c.verify ? <div className="font-mono text-xs text-muted-foreground">検証: {c.verify}</div> : null}
            <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded bg-muted p-2 font-mono text-xs leading-relaxed text-foreground">{c.body}</pre>
          </CollapsibleContent>
        </Collapsible>
      ) : null}
    </div>
  );
}

/** 年間計画: 月見出しごとに 1 つの表。月の中は期日の早い順 (期日が同じなら台帳の順) */
function AnnualMonths({ cards, today }: { cards: TodoCard[]; today: string }) {
  const months = [...new Set(cards.map((c) => c.month ?? "月なし"))].sort();
  return (
    <>
      {months.map((month) => {
        const inMonth = cards
          .filter((c) => (c.month ?? "月なし") === month)
          .sort((x, y) => (x.due ?? "9999").localeCompare(y.due ?? "9999") || x.line - y.line);
        return (
          <Section key={month} id={`month-${month}`} title={month} count={`${inMonth.length} 件`}>
            {/* 狭い幅で長い ID が列を占めてタスクが押し出されないよう、ID はタスクの列の先頭に置く */}
            <DataTable columns={["期日", "タスク"]}>
              {inMonth.map((c) => (
                <Row key={c.path + c.line}>
                  <Cell nowrap className={isOverdue(c, today) ? "text-negative" : "text-muted-foreground"}>
                    {c.due ?? "—"}
                  </Cell>
                  {/* 待ちの理由と期日超過はタスクの列のバッジで出す (backlog と同じ見せ方) */}
                  <Cell>
                    <div className="flex flex-col gap-1">
                      <span className="break-all font-mono text-xs text-muted-foreground">{c.id ?? "—"}</span>
                      <TodoCardCell c={c} today={today} />
                    </div>
                  </Cell>
                </Row>
              ))}
            </DataTable>
          </Section>
        );
      })}
    </>
  );
}

/** grouped: KPI ごとの表として並べるとき。表ごとの検索と区分の絞り込みを出さない */
function ImprovementsGrid({ rows, abs, today, grouped = false }: { rows: ImprovementRow[]; abs: string; today: string; grouped?: boolean }) {
  const groups = grouped ? [] : [...new Set(rows.map((r) => r.tierLabel))];
  return (
    <DataGrid
      columns={[
        { id: "id", header: "ID", sortable: true, nowrap: true },
        { id: "title", header: "タイトル", sortable: true },
        { id: "tier", header: "区分", sortable: true, nowrap: true },
        { id: "status", header: "Status", sortable: true, nowrap: true },
        { id: "due", header: "Due", sortable: true, nowrap: true },
        { id: "owner", header: "Owner", sortable: true, nowrap: true },
        { id: "metric", header: "Metric", nowrap: true },
      ]}
      rows={rows.map((r) => {
        const overdue = !!r.due && r.due < today;
        return {
          id: r.id,
          cells: [
            <a key="i" href={editorHref(abs, r.line)} className={`${LINK} font-mono text-xs`}>
              {r.id}
            </a>,
            r.title,
            <span key="t" className="text-muted-foreground">
              {r.tierLabel}
            </span>,
            <StatusBadge key="s" tone={r.status === "in-progress" ? "info" : "neutral"}>
              {r.status}
            </StatusBadge>,
            <span key="d" className={overdue ? "text-negative" : "text-muted-foreground"}>
              {r.due}
            </span>,
            <span key="o" className="text-muted-foreground">
              {r.owner}
            </span>,
            <span key="m" className="text-muted-foreground">
              {r.metric}
            </span>,
          ],
          sort: [r.id, r.title, r.tierLabel, r.status, r.due || null, r.owner, null],
          search: grouped ? undefined : `${r.id} ${r.title} ${r.owner} ${r.metric}`,
          facet: r.tierLabel,
          tone: overdue ? ("bad" as const) : undefined,
        };
      })}
      facets={groups.map((g) => ({ value: g, label: g }))}
      searchPlaceholder="ID・タイトル・Owner で絞り込み"
    />
  );
}

/**
 * 効果の判定待ちを KPI ごとに束ねる。見出しに KPI の今週の値と目標を出し、経営状況の KPI ツリーの続きとして読めるようにする。
 * KPI ツリーが読めないときは束ねず、台帳の順の 1 枚の表に戻す (行を隠さない)。
 */
function ImprovementsByKpi({ rows, abs, today }: { rows: ImprovementRow[]; abs: string; today: string }) {
  const summary = readKpiSummary();
  if (hasError(summary)) return <ImprovementsGrid rows={rows} abs={abs} today={today} />;
  const state = (n: KpiNode) =>
    `今週 ${n.value ?? "—"}・目標 ${n.target ? `${n.target.value.toLocaleString("ja-JP")} (${n.target.dueWeek})` : "—"}`;
  return (
    <>
      {groupImprovementsByKpi(rows, summary.nodes).map((g) => (
        <Section
          key={g.id}
          title={g.node ? g.node.label : "KPI 未設定"}
          count={`${g.rows.length} 件`}
          note={g.node ? undefined : "タイトルに [kpi: id] が無いか、KPI ツリーに無い id の行"}
        >
          {g.node ? <p className="m-0 text-xs text-muted-foreground">{state(g.node)}</p> : null}
          <ImprovementsGrid rows={g.rows} abs={abs} today={today} grouped />
        </Section>
      ))}
    </>
  );
}

/** カード ID → エディタで開く先。やること・年間計画のカードと効果の判定待ちの行から引く (計画が指すカードが今も台帳にあるか) */
function cardLocator(board: TodoBoard): Map<string, { href: string; where: string }> {
  const m = new Map<string, { href: string; where: string }>();
  for (const c of board.items) if (c.id && (c.layer === "backlog" || c.layer === "annual")) m.set(c.id, { href: editorHref(c.abs, c.line), where: c.layerLabel });
  const imp = board.layers.find((l) => l.id === "improvements");
  for (const r of board.improvements) if (imp) m.set(r.id, { href: editorHref(imp.abs, r.line), where: imp.label });
  return m;
}

/**
 * 今週の計画: 「今週のタスク」のチェック項目を 1 行ずつ並べる (区分・状態・カード・規模)。
 * weekly.md の見出しはカードではないので、タスク以外の節 (申し送り・振り返り・オーナー作業など) は表の下に参照として並べる。
 */
function WeeklyPlan({ tasks, sections, board, abs }: { tasks: WeeklyTask[]; sections: TodoCard[]; board: TodoBoard; abs: string }) {
  const cards = cardLocator(board);
  const done = tasks.filter((t) => t.done).length;
  const must = tasks.filter((t) => t.group === "Must");
  return (
    <>
      <Grid min="sm">
        <StatCard label="タスク" icon={<ListTodoIcon />} value={tasks.length} sub={`済み ${done} 件`} />
        <StatCard
          label="Must の済み"
          icon={<CircleAlertIcon />}
          value={`${must.filter((t) => t.done).length} / ${must.length}`}
          tone={must.length && must.every((t) => t.done) ? "good" : "neutral"}
        />
      </Grid>
      <Section title={TASK_SECTION} count={`${tasks.length} 件`}>
        <DataTable columns={["区分", "状態", "タスク", "カード", "規模"]}>
          {tasks.map((t) => (
            <Row key={t.line}>
              <Cell nowrap>{t.group || "—"}</Cell>
              <Cell nowrap>
                <StatusBadge tone={t.done ? "good" : "neutral"}>{t.done ? "済み" : "未"}</StatusBadge>
              </Cell>
              <Cell>
                <div className="flex flex-col gap-1.5">
                  <a href={editorHref(abs, t.line)} className={LINK} title={`weekly.md:${t.line} を VS Code で開く`}>
                    {t.title}
                  </a>
                  {t.body ? (
                    <Collapsible className="flex flex-col gap-1.5">
                      <CollapsibleTrigger render={<Button variant="ghost" size="sm" className="self-start" />}>手順と完了条件</CollapsibleTrigger>
                      <CollapsibleContent>
                        <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded bg-muted p-2 font-mono text-xs leading-relaxed text-foreground">{t.body}</pre>
                      </CollapsibleContent>
                    </Collapsible>
                  ) : null}
                </div>
              </Cell>
              <Cell>
                <div className="flex flex-col gap-1">
                  {t.cardIds.length
                    ? t.cardIds.map((id) => {
                        const at = cards.get(id);
                        return at ? (
                          <a key={id} href={at.href} className={`${LINK} break-all font-mono text-xs`} title={`${at.where} のカードを開く`}>
                            {id}
                          </a>
                        ) : (
                          <span key={id} className="break-all font-mono text-xs text-muted-foreground" title="やること・年間計画・効果の判定待ちのどれにも無い (閉じたか、ID の誤り)">
                            {id} (台帳に無い)
                          </span>
                        );
                      })
                    : "—"}
                </div>
              </Cell>
              <Cell nowrap muted>
                {t.size ?? "—"}
              </Cell>
            </Row>
          ))}
        </DataTable>
      </Section>
      <Section title="計画の本文" count={`${sections.length} 節`} note="タスク以外の節。見出しから weekly.md の該当行を開く">
        <DataTable columns={["節"]}>
          {sections.map((c) => (
            <Row key={c.line}>
              <Cell>
                <TodoCardCell c={c} today="" />
              </Cell>
            </Row>
          ))}
        </DataTable>
      </Section>
    </>
  );
}

/** 1 つの層を描く。層は呼び出し側のページ (URL のパス) が決める */
export function TodoBoardView({ layer, q, review }: { layer: LayerId; q: TodoQuery; review?: React.ReactNode }) {
  const board = todoBoard();
  const today = new Date().toISOString().slice(0, 10);

  if (board.error) {
    return (
      <>
        <PageHeading title="TODO ボード" source={`${datasetDir("agent.todo")}/`} />
        <ErrorNote error={board.error} />
      </>
    );
  }

  const layerMeta = board.layers.find((l) => l.id === layer);
  const allLayerCards = board.items.filter((c) => c.layer === layer);
  // ?id= はその 1 枚だけを表示する。この層に無ければ 0 枚になり、下で「見つからない」と出す
  const pinned = q.id ?? null;
  const effects = pinned ? board.improvements.filter(r=>r.id===pinned) : board.improvements;
  const layerCards = pinned ? allLayerCards.filter((c) => c.id === pinned) : allLayerCards;
  // 種類タグを持つのは backlog だけ。他層で空の絞り込みを出さない
  const faceted = layer === "backlog";

  const tier = TIERS.some((t) => t.key === q.t) ? (q.t as TierKey) : null;
  const kind = faceted && q.k && layerCards.some((c) => c.kind === q.k) ? q.k : null;
  const wait = faceted && q.w && (q.w === NO_WAIT || board.waits.includes(q.w)) ? q.w : null;

  const byTier = (cs: TodoCard[]) => (tier ? cs.filter((c) => tierKey(c) === tier) : cs);
  const byKind = (cs: TodoCard[]) => (kind ? cs.filter((c) => c.kind === kind) : cs);
  const byWait = (cs: TodoCard[]) =>
    wait ? cs.filter((c) => (wait === NO_WAIT ? c.waits.length === 0 : c.waits.includes(wait))) : cs;

  // 各軸のスコープ＝自分以外の絞り込みだけを当てた集合
  const tierScope = byKind(byWait(layerCards));
  const kindScope = byTier(byWait(layerCards));
  const waitScope = byTier(byKind(layerCards));
  const tierCounts = countBy(tierScope, tierKey);
  const kindCounts = countBy(kindScope, (c) => c.kind);
  const waitCounts = countWaits(waitScope);
  const items = byTier(tierScope);

  const now: Query = {
    f: layer,
    t: tier ?? undefined,
    k: kind ?? undefined,
    w: wait ?? undefined,
  };

  // 語彙の宣言順で並べる (件数順にすると押すたびに行が動く)。待ちなしは最後
  const kindKeys = board.kinds.filter((k) => kindCounts.has(k) || kind === k);
  const waitKeys = [...board.waits, NO_WAIT].filter((w) => waitCounts.has(w) || wait === w);
  const overdueCount = items.filter((c) => isOverdue(c, today)).length;
  const tierLabel = new Map(TIERS.map((t) => [t.key, t]));
  // 優先度の宣言順 (高 → 未設定) に並べる。同じ優先度の中は台帳の順のまま
  const byTierOrder = (cs: TodoCard[]) => [...cs].sort((x, y) => (TIER_ORDER.get(tierKey(x)) ?? 0) - (TIER_ORDER.get(tierKey(y)) ?? 0));

  return (
    <>
      <PageHeading title="TODO ボード" source={`${datasetDir("agent.todo")}/ (構文の正典: todo-standards.md・doboku-note と統一)`} accessLabel="読み取り専用。編集はタイトルのリンクからエディタで開く" />

      <Section
        title={LAYER_TITLES[layer]}
        count={`${layerMeta?.count ?? 0} 件`}
        note={
          layerMeta ? (
            <a href={editorHref(layerMeta.abs, 1)} className={LINK} title={layerMeta.rel}>
              {layerMeta.file} を開く{layerMeta.updated ? ` (更新 ${layerMeta.updated})` : ""}
            </a>
          ) : undefined
        }
      >
        <p className="text-xs text-muted-foreground">{LAYER_HINTS[layer]}</p>
      </Section>

      {layer === "annual" ? (
        <>
          <Grid min="sm">
            <StatCard label="カード" icon={<ListTodoIcon />} value={layerCards.length} sub={`${new Set(layerCards.map((c) => c.month)).size} か月`} />
            <StatCard label="期日超過" icon={<CalendarClockIcon />} value={layerCards.filter((c) => isOverdue(c, today)).length} tone={layerCards.some((c) => isOverdue(c, today)) ? "bad" : "good"} />
          </Grid>
          <AnnualMonths cards={layerCards} today={today} />
        </>
      ) : layer === "weekly" && board.weeklyTasks.length ? (
        <WeeklyPlan
          tasks={board.weeklyTasks}
          sections={layerCards.filter((c) => c.title !== TASK_SECTION)}
          board={board}
          abs={layerMeta?.abs ?? ""}
        />
      ) : layer === "improvements" ? (
        <>
          <Grid min="sm">
            <StatCard label="施策" icon={<ListTodoIcon />} value={effects.length} />
            <StatCard
              label="期日超過"
              icon={<CalendarClockIcon />}
              value={effects.filter((r) => r.due && r.due < today).length}
              tone={effects.some((r) => r.due && r.due < today) ? "bad" : "good"}
            />
          </Grid>
          {pinned && <p>{effects.length ? pinned+" を表示中" : "該当する判定待ちはありません"}　<Link href="/strategy/effects" className="underline">すべて表示</Link></p>}
          <p className="text-sm"><Link className="underline" href="/site/page-audit?tab=impact">公開日から操作と収益を比較</Link>　<Link className="underline" href="/strategy/revenue">広告の実験結果</Link>　<Link className="underline" href="/channel#impact">SNSの検証</Link></p>
          {review}
          <ImprovementsByKpi rows={effects} abs={layerMeta?.abs ?? ""} today={today} />
        </>
      ) : (
        <>
          <Grid min="sm">
            <StatCard label="表示中のカード" icon={<ListTodoIcon />} value={items.length} sub={`この台帳 ${allLayerCards.length} 件`} />
            <StatCard
              label="優先度 高"
              icon={<CircleAlertIcon />}
              value={items.filter((c) => c.tier === "high").length}
              tone={items.some((c) => c.tier === "high") ? "warn" : "neutral"}
            />
            <StatCard label="期日超過" icon={<CalendarClockIcon />} value={overdueCount} tone={overdueCount ? "bad" : "good"} />
            <StatCard
              label="不具合"
              icon={<BugIcon />}
              value={items.filter((c) => c.kind === "不具合").length}
              tone={items.some((c) => c.kind === "不具合") ? "bad" : "good"}
            />
          </Grid>

          <div className="flex flex-col gap-2">
            <Facet
              title="優先度"
              param="t"
              now={now}
              active={tier}
              total={tierScope.length}
              items={TIERS.filter((t) => tierCounts.has(t.key) || tier === t.key).map((t) => ({
                key: t.key,
                label: t.label,
                count: tierCounts.get(t.key) ?? 0,
              }))}
            />
            {faceted ? (
              <Facet
                title="種類"
                param="k"
                now={now}
                active={kind}
                total={kindScope.length}
                items={kindKeys.map((v) => ({ key: v, label: v, count: kindCounts.get(v) ?? 0 }))}
              />
            ) : null}
            {faceted ? (
              <Facet
                title="待ち"
                param="w"
                now={now}
                active={wait}
                total={waitScope.length}
                items={waitKeys.map((v) => ({ key: v, label: v === NO_WAIT ? "なし" : v, count: waitCounts.get(v) ?? 0 }))}
              />
            ) : null}
            {tier || kind || wait || pinned ? (
              <Link href={href({}, { f: now.f })} className={`${LINK} self-start text-xs`}>
                すべて解除
              </Link>
            ) : null}
            {pinned ? (
              <p className="m-0 text-xs text-muted-foreground">
                {layerCards.length
                  ? `ID ${pinned} の 1 枚だけを表示しています。`
                  : `ID ${pinned} のカードはこの台帳にありません (閉じたか、ほかの台帳にあります)。`}
              </p>
            ) : null}
          </div>

          <DataGrid
            columns={[
              { id: "tier", header: "優先度", sortable: true, nowrap: true },
              { id: "id", header: "ID", sortable: true, nowrap: true },
              { id: "title", header: "タスク" },
              { id: "due", header: "期日", sortable: true, nowrap: true },
            ]}
            rows={byTierOrder(items).map((c) => {
              const t = tierLabel.get(tierKey(c));
              const overdue = isOverdue(c, today);
              return {
                id: c.path + c.line,
                cells: [
                  <StatusBadge key="t" tone={t?.tone ?? "neutral"}>
                    {t?.label ?? "未設定"}
                  </StatusBadge>,
                  <span key="i" className="font-mono text-xs text-muted-foreground">
                    {c.id ?? "—"}
                  </span>,
                  <TodoCardCell key="c" c={c} today={today} />,
                  <span key="d" className={overdue ? "text-negative" : "text-muted-foreground"}>
                    {c.due ?? "—"}
                  </span>,
                ],
                sort: [TIER_ORDER.get(tierKey(c)) ?? null, c.id, null, c.due],
                search: `${c.id ?? ""} ${c.title} ${c.kind ?? ""} ${c.waits.join(" ")}`,
                tone: overdue ? ("bad" as const) : undefined,
              };
            })}
            searchPlaceholder="ID・タスク名で絞り込み"
            empty="該当するカードはありません。"
          />
        </>
      )}
    </>
  );
}
