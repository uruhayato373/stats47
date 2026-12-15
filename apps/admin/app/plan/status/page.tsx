import Link from "next/link";

import { Cell, DataTable, EmptyRow, PanelCard, Row, StatCard, StatusBadge, TrendChart } from "@/components/admin-ui";
import { Grid } from "@/components/layout-primitives";
import { ErrorNote, PageHeading } from "@/components/ops/primitives";
import { backlogStatus, type StatusCard } from "@/lib/server/backlog-status";
import { todoBoard } from "@/lib/server/todo";

import { datasetDir } from "../../../../../config/datasets.mjs";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "いまの状況 — stats47 admin" };

const LINK = "underline-offset-4 hover:underline";
/** 滞留・期限超過は古い順に先頭だけを出し、全件は一覧へ送る */
const LIST_MAX = 8;
const TOP_GROUP = "Must";

/** 題名を、そのカードがある層の一覧へのリンクにする */
function CardRows({ cards, empty }: { cards: StatusCard[]; empty: string }) {
  if (!cards.length) return <EmptyRow colSpan={3}>{empty}</EmptyRow>;
  return cards.map((c) => (
    <Row key={c.id ?? c.title}>
      <Cell>
        {c.id ? (
          <Link className={LINK} href={`/plan/${c.annual ? "year" : "backlog"}?id=${encodeURIComponent(c.id)}`}>
            {c.title}
          </Link>
        ) : (
          c.title
        )}
      </Cell>
      <Cell nowrap muted>{c.lane ?? "—"}</Cell>
      <Cell nowrap muted>{c.due ?? "—"}</Cell>
    </Row>
  ));
}

function CardPanel({ title, description, cards, empty }: { title: string; description?: string; cards: StatusCard[]; empty: string }) {
  return (
    <PanelCard title={title} description={description}>
      <DataTable columns={["作業", "領域", "期日"]}>
        <CardRows cards={cards} empty={empty} />
      </DataTable>
    </PanelCard>
  );
}

/**
 * /plan/status — 今日オーナーが判断することと、作業の流れが詰まっていないか。
 * 数は backlog-kpi.cjs が作り、ここでは足し直さない。台帳への書き込みは npm run backlog だけが行うので、操作のボタンは置かない。
 */
export default function StatusPage() {
  const view = backlogStatus();
  const heading = (
    <PageHeading title="いまの状況" source={datasetDir("agent.todo")}>
      <p className="m-0 text-sm text-muted-foreground">今日判断することと、作業の流れが詰まっていないかを確かめる画面です。</p>
    </PageHeading>
  );
  if (!view.status) {
    return (
      <>
        {heading}
        <ErrorNote error={view.error} />
      </>
    );
  }
  const { now, limits, flow, kpis, sources } = view.status;
  const musts = todoBoard().weeklyTasks.filter((t) => t.group === TOP_GROUP);
  const thisWeek = flow.outcomes.at(-1);
  const overdue = now.overdue.length + now.overdueEffects.length;

  return (
    <>
      {heading}
      <CardPanel
        title={`今日判断すること (${now.decisions.shown.length} / ${now.decisions.total} 件)`}
        description="優先の高い順に、一度に出すのは 5 件までです。可否はセッションで伝えれば、台帳へ反映されます。"
        cards={now.decisions.shown}
        empty="判断を待つ作業はありません"
      />

      <Grid min="sm">
        <StatCard label="自動で進められる" value={now.automatic.length} sub="待ちの無い自動処理の作業" />
        <StatCard label="オーナーの操作待ち" value={now.ownerActions.length} sub="ログインか本人の作業" tone={now.ownerActions.length ? "warn" : "neutral"} />
        <StatCard label="効果の判定待ち" value={now.measuring.effects} sub={`ほかに結果の確認待ち ${now.measuring.checks}`} />
        <StatCard label="期限超過" value={overdue} tone={overdue ? "bad" : "good"} />
        <StatCard label="長期滞留" value={now.aged.length} sub="30 日を超えて誰も着手していない" tone={now.aged.length ? "warn" : "good"} />
        <StatCard
          label="今週の成果"
          value={thisWeek?.delivered ?? 0}
          sub={`実装完了の数。整理 ${thisWeek?.cleanup ?? 0}・統合 ${thisWeek?.merged ?? 0}・見送り ${thisWeek?.dropped ?? 0} は別`}
        />
      </Grid>

      <PanelCard title="今週の最優先">
        <DataTable columns={["作業", "状態"]}>
          {musts.length ? (
            musts.map((t) => (
              <Row key={t.line}>
                <Cell>{t.title}</Cell>
                <Cell nowrap>
                  <StatusBadge tone={t.done ? "good" : "neutral"}>{t.done ? "済み" : "未完了"}</StatusBadge>
                </Cell>
              </Row>
            ))
          ) : (
            <EmptyRow colSpan={2}>今週の計画に最優先がありません</EmptyRow>
          )}
        </DataTable>
      </PanelCard>

      <CardPanel title={`優先度の高い不具合 (${now.critical.length} 件)`} description="件数の上限はありません。" cards={now.critical} empty="ありません" />
      <CardPanel title={`進行中 (${now.wip.length} / 上限 ${limits.wip})`} cards={now.wip} empty="進行中の作業はありません" />

      <PanelCard title="運用の指標" description="記録から復元できない値は、推測せず未測定と出します。">
        <DataTable columns={["指標", "値", "目標", "判定"]}>
          {kpis.map((k) => (
            <Row key={k.key}>
              <Cell>
                {k.label}
                <span className="block text-xs text-muted-foreground">{k.note}</span>
              </Cell>
              <Cell nowrap>{view.kpiValues[k.key]}</Cell>
              <Cell nowrap muted>{k.goal ?? "—"}</Cell>
              <Cell nowrap>{k.ok === null ? "—" : <StatusBadge tone={k.ok ? "good" : "bad"}>{k.ok ? "達成" : "未達"}</StatusBadge>}</Cell>
            </Row>
          ))}
        </DataTable>
      </PanelCard>

      <TrendChart
        title="週ごとの起票と行き先"
        description={`いまの枚数は ${flow.total} 枚 (目安 ${flow.target}) で、ほかに時期や結果を待つ作業が ${flow.annualTotal} 枚あります。`}
        kind="bar"
        xKey="week"
        data={flow.weeks.map((w, i) => ({ week: w.week, filed: w.filed, delivered: flow.outcomes[i].delivered, cleanup: flow.outcomes[i].cleanup + flow.outcomes[i].other, merged: flow.outcomes[i].merged, dropped: flow.outcomes[i].dropped }))}
        series={[
          { key: "filed", label: "新規採用" },
          { key: "delivered", label: "実装完了" },
          { key: "cleanup", label: "整理" },
          { key: "merged", label: "統合" },
          { key: "dropped", label: "見送り" },
        ]}
        footer="起票日を残さずに消えた過去の作業は数えられないので、新規採用は実際より少なく出ます。"
      />

      <PanelCard title="どこから来た作業が終わっているか" description="検出と処置待ちは指摘の数、ほかは作業の枚数です。1 つの作業が複数の指摘をまとめます。">
        <DataTable columns={["起票元", "検出", "処置待ち", "未完了", "実装完了", "整理", "統合", "見送り", "完了率"]}>
          {sources.map((s) => (
            <Row key={s.source}>
              <Cell>{s.source}</Cell>
              <Cell>{s.detected ?? "未測定"}</Cell>
              <Cell>{s.waiting ?? "未測定"}</Cell>
              <Cell>{s.open}</Cell>
              <Cell>{s.delivered}</Cell>
              <Cell>{s.cleanup}</Cell>
              <Cell>{s.merged}</Cell>
              <Cell>{s.dropped}</Cell>
              <Cell>{s.deliveredRate === null ? "—" : `${Math.round(s.deliveredRate * 100)}%`}</Cell>
            </Row>
          ))}
        </DataTable>
      </PanelCard>

      <CardPanel title={`期限を過ぎた作業 (古い順に ${Math.min(LIST_MAX, now.overdue.length)} / ${now.overdue.length} 件)`} cards={now.overdue.slice(0, LIST_MAX)} empty="ありません" />
      <CardPanel title={`長期滞留 (優先順に ${Math.min(LIST_MAX, now.aged.length)} / ${now.aged.length} 件)`} cards={now.aged.slice(0, LIST_MAX)} empty="ありません" />

      <p className="m-0 text-sm text-muted-foreground">
        アクセスと収益への貢献は
        <Link className={LINK} href="/strategy/status">経営状況</Link>と
        <Link className={LINK} href="/strategy/effects">効果の判定待ち</Link>で確かめます。
      </p>
    </>
  );
}
