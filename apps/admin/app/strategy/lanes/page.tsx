import Link from "next/link";
import { ChevronDownIcon, CrosshairIcon, ListChecksIcon, TagIcon, WorkflowIcon } from "lucide-react";

import { Cell, DataTable, Row, StatCard, StatusBadge } from "@/components/admin-ui";
import { Grid, Section, Stack } from "@/components/layout-primitives";
import { ErrorNote, PageHeading } from "@/components/ops/primitives";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@stats47/components";
import { LaneDetail, type LaneDetailData } from "@/components/strategy/lane-detail";
import { LAYER_PATH } from "@/components/todo/todo-board";
import { docHref } from "@/lib/server/domains";
import { readKpiSummary, type KpiNode } from "@/lib/server/kpi";
import { hasError } from "@/lib/server/state-io";
import { strategyLaneBoard, type LaneView, type Stance } from "@/lib/server/strategy-lanes";
import { todoBoard } from "@/lib/server/todo";

export const dynamic = "force-dynamic";
export const metadata = { title: "領域と構え — stats47 admin" };

/**
 * 領域と構え: 台帳 business.domain-stances と、月次 focus_domains → 週次 Must → backlog [領域:] の配線。
 * 読み取り専用。構えの変更は台帳を編集し、計画は /monthly-plan・/weekly-plan が書く。
 */

const stanceTone: Record<Stance, "good" | "neutral" | "bad"> = {
  攻める: "good",
  維持: "neutral",
  凍結: "bad",
};
const weeklyTone = {
  aligned: "good",
  "off-focus": "warn",
  unresolved: "warn",
  frozen: "bad",
} as const;
const weeklyLabel = {
  aligned: "重点内",
  "off-focus": "重点外",
  unresolved: "領域不明",
  frozen: "凍結",
} as const;
const tierLabel = { high: "高", mid: "中", low: "低", hold: "判断待ち" } as const;

/** 収益化戦略の文書 (出典の節のリンク先) */
const STRATEGY_DOC = "docs/00_プロジェクト管理/02_収益化戦略.md";

/** 施策の題名は長い説明を含むので、最初の句点・かっこの前までを見出しとして使う */
const headline = (title: string) => title.split(/[。（(\[]/)[0].trim().slice(0, 60);

/** カード・施策の ID → 題名とリンク先 (やること・年間計画は ?id= でその 1 枚、施策は効果の判定待ち) */
function refIndex(): Map<string, { title: string; href: string }> {
  const board = todoBoard();
  const m = new Map<string, { title: string; href: string }>();
  for (const c of board.items) {
    if (!c.id || (c.layer !== "backlog" && c.layer !== "annual")) continue;
    m.set(c.id, { title: headline(c.title), href: `${LAYER_PATH[c.layer]}?id=${encodeURIComponent(c.id)}` });
  }
  for (const r of board.improvements) m.set(r.id, { title: headline(r.title), href: LAYER_PATH.improvements });
  return m;
}

/** 表と詳細のパネルに出す値を、台帳と KPI ツリーとカードの台帳から組み立てる */
function detailOf(lane: LaneView, kpis: Map<string, KpiNode>, refs: Map<string, { title: string; href: string }>): LaneDetailData {
  return {
    name: lane.name,
    stance: lane.stance,
    stanceTone: stanceTone[lane.stance],
    aim: lane.aim,
    gate: lane.gate,
    notes: lane.notes,
    kpis: lane.kpis.map((id) => {
      const n = kpis.get(id);
      return { label: n?.label ?? id, value: n?.value ?? null, target: n?.target ? `${n.target.value.toLocaleString("ja-JP")} (${n.target.dueWeek})` : null };
    }),
    refs: lane.refs.map((id) => refs.get(id) ?? { title: id, href: null }),
    basis: lane.basis ? { text: `収益化戦略 ${lane.basis.sections.join("・")} (${lane.basis.decidedOn} に決定)`, href: docHref(STRATEGY_DOC) } : null,
    cardsHref: `/domains/${lane.domain}`,
    cardCount: lane.cards.length + lane.improvementIds.length,
  };
}

/** 領域と構え (型 B: 一覧・キュー)。件数 → 領域の表 → 警告 → 今週の計画 → 領域別のバックログ */
export default function StrategyLanesPage() {
  const board = strategyLaneBoard();
  const errors = board.issues.filter((i) => i.level === "error");
  const warnings = board.issues.filter((i) => i.level === "warning");
  const must = board.weekly.filter((w) => w.section === "Must");
  const mustAligned = must.filter((w) => w.status === "aligned").length;
  const laned = board.totalCards - board.unlanedCards.length;
  const summary = readKpiSummary();
  const kpis = new Map(hasError(summary) ? [] : summary.nodes.map((n) => [n.id, n]));
  const refs = refIndex();

  return (
    <>
      <PageHeading title="領域と構え" source={board.source}>
        <p className="max-w-4xl text-sm text-muted-foreground">どの領域に力を入れるか (構え) と、今月・今週の計画がそれに沿っているかを見る。</p>
      </PageHeading>

      {board.error ? <ErrorNote error={board.error} /> : null}

      <Grid min="sm">
        <StatCard
          label="今月の重点領域"
          icon={<CrosshairIcon />}
          value={board.focusLanes?.length ? board.focusLanes.join(" / ") : "未設定"}
          sub="monthly.md の focus_domains"
          tone={board.focusLanes?.length ? "good" : "warn"}
        />
        <StatCard
          label="今週の Must が重点内"
          icon={<ListChecksIcon />}
          value={`${mustAligned}/${must.length}`}
          sub="不具合カードは重点外でも可"
          tone={must.length > 0 && mustAligned === must.length ? "good" : "warn"}
        />
        <StatCard
          label="領域付きカード"
          icon={<TagIcon />}
          value={`${laned}/${board.totalCards}`}
          sub="backlog の [領域:] タグ"
          tone={laned === board.totalCards ? "good" : "warn"}
        />
        <StatCard
          label="配線の検査"
          icon={<WorkflowIcon />}
          value={`error ${errors.length} / warning ${warnings.length}`}
          sub="DG073〜080"
          tone={errors.length ? "bad" : warnings.length ? "warn" : "good"}
        />
      </Grid>

      <Section title="領域と構え" count={board.lanes.length}>
        {/* 表は判断に要る 5 列だけ。条件・補足・関連カード・出典は領域名を押すと開く詳細のパネルに置く */}
        <DataTable columns={["領域", "構え", "今の狙い", "KPI (今週)", "カード"]}>
          {board.lanes.map((lane) => {
            const detail = detailOf(lane, kpis, refs);
            return (
              <Row key={lane.name}>
                <Cell nowrap>
                  <LaneDetail lane={detail} />
                  {lane.isFocus ? (
                    <span className="ml-1.5">
                      <StatusBadge tone="info">今月の重点</StatusBadge>
                    </span>
                  ) : null}
                </Cell>
                <Cell nowrap>
                  <StatusBadge tone={stanceTone[lane.stance]}>{lane.stance}</StatusBadge>
                </Cell>
                <Cell>
                  <span className="min-w-56">{lane.aim}</span>
                </Cell>
                <Cell muted>
                  {detail.kpis.length ? (
                    <ul className="m-0 flex flex-col gap-0.5 text-xs">
                      {detail.kpis.map((k) => (
                        <li key={k.label} className="whitespace-nowrap">
                          {k.label} <span className="text-foreground">{k.value ?? "—"}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    "—"
                  )}
                </Cell>
                <Cell nowrap>
                  <Link className="font-medium underline-offset-4 hover:underline" href={detail.cardsHref}>
                    {detail.cardCount} 枚
                  </Link>
                </Cell>
              </Row>
            );
          })}
        </DataTable>
      </Section>

      {board.issues.length > 0 ? (
        <Section title="配線の警告" count={board.issues.length}>
          <ul className="flex flex-col gap-1 text-sm">
            {board.issues.map((issue, i) => (
              <li key={`${issue.code}-${i}`} className="flex gap-2">
                <StatusBadge tone={issue.level === "error" ? "bad" : "warn"}>{issue.code}</StatusBadge>
                <span className="text-muted-foreground">{issue.file}</span>
                <span className="text-foreground">{issue.message}</span>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section title="今週の計画と領域" count={board.weekly.length}>
        <DataTable columns={["節", "タスク", "領域", "判定"]}>
          {board.weekly.map((item) => (
            <Row key={item.line}>
              <Cell nowrap muted>{item.section}</Cell>
              <Cell>
                {item.done ? <span className="mr-1 text-positive">✓</span> : null}
                {item.text.replace(/`/g, "")}
              </Cell>
              <Cell nowrap>{item.lanes.length ? item.lanes.join(", ") : "—"}</Cell>
              <Cell nowrap>
                <StatusBadge tone={weeklyTone[item.status]}>{weeklyLabel[item.status]}</StatusBadge>
              </Cell>
            </Row>
          ))}
        </DataTable>
        <p className="text-xs text-muted-foreground">
          詳細は <Link className="font-medium underline-offset-4 hover:underline" href="/plan/week">今週の計画</Link>。
        </p>
      </Section>

      <Section title="領域別のバックログ">
        <Stack gap="sm">
          {board.lanes.map((lane) => (
            <Collapsible key={lane.name} className="rounded-md border p-3">
              <CollapsibleTrigger className="group/trigger flex w-full cursor-pointer items-center gap-2 text-left text-sm">
                <ChevronDownIcon className="size-4 text-muted-foreground transition-transform group-data-[panel-open]/trigger:rotate-180" aria-hidden="true" />
                <span className="font-semibold">{lane.name}</span>
                <StatusBadge tone={stanceTone[lane.stance]}>{lane.stance}</StatusBadge>
                <span className="text-xs text-muted-foreground">
                  backlog {lane.cards.length} 件 / 改善 {lane.improvementIds.length} 件
                </span>
              </CollapsibleTrigger>
              <CollapsibleContent>
              <ul className="mt-2 flex flex-col gap-1 text-sm">
                {/* ID は出さず、題名をそのカード 1 枚へのリンクにする */}
                {lane.cards.map((card) => (
                  <li key={card.id ?? card.title} className="flex flex-wrap items-center gap-2">
                    <StatusBadge>{tierLabel[card.tier]}</StatusBadge>
                    {card.kind ? <StatusBadge tone={card.kind === "不具合" ? "bad" : "neutral"}>{card.kind}</StatusBadge> : null}
                    {card.id ? (
                      <Link className="underline-offset-4 hover:underline" href={`${LAYER_PATH.backlog}?id=${encodeURIComponent(card.id)}`}>
                        {card.title}
                      </Link>
                    ) : (
                      <span>{card.title}</span>
                    )}
                  </li>
                ))}
                {lane.improvementIds.map((id) => (
                  <li key={id} className="flex flex-wrap items-center gap-2">
                    <StatusBadge tone="info">効果の判定待ち</StatusBadge>
                    <Link className="underline-offset-4 hover:underline" href={LAYER_PATH.improvements}>
                      {refs.get(id)?.title ?? id}
                    </Link>
                  </li>
                ))}
              </ul>
              </CollapsibleContent>
            </Collapsible>
          ))}
        </Stack>
      </Section>

      {/* 決まりの説明は判断に毎回は要らないので末尾に置く (2026-12-03 オーナー指摘) */}
      <Section title="この画面の決まり">
        <ul className="m-0 flex max-w-4xl list-disc flex-col gap-1 pl-5 text-xs text-muted-foreground">
          <li>構えは、どこに投資を増やすか (攻める)・現状のままか (維持)・止めるか (凍結)。</li>
          <li>月次の重点は「攻める」領域から 1〜2 個選び、週次の Must は重点の領域のカードか不具合から選ぶ。</li>
          <li>構えを変えるときは台帳を編集し、理由を収益化戦略 §5 に書く。表に出す文は 1 文にし、カードは refs、決めた日と節は basis に置く。</li>
          <li>領域の名前を押すと、構えを変える条件・補足・KPI の目標・関連カード・出典が右に開く。</li>
          <li>
            配線の検査は <code className="rounded bg-muted px-1 font-mono">npm run docs:check</code> (DG073〜080) と同じ判定。KPI 列は構えを変える判断に使う KPI の今週の値。
          </li>
        </ul>
      </Section>
    </>
  );
}
