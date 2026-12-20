import Link from "next/link";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@stats47/components";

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
type NotedCard = StatusCard & { reason?: string; lastTouched?: string | null };

function CardRows({ cards, empty }: { cards: NotedCard[]; empty: string }) {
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
        {(c.reason || c.lastTouched) && (
          <span className="block text-xs text-muted-foreground">{c.reason ?? `起票 ${c.filed ?? "不明"}・最後の記録 ${c.lastTouched}`}</span>
        )}
      </Cell>
      <Cell nowrap muted>{c.lane ?? "—"}</Cell>
      <Cell nowrap muted>{c.due ?? "—"}</Cell>
    </Row>
  ));
}

function CardPanel({ title, description, cards, empty }: { title: string; description?: string; cards: NotedCard[]; empty: string }) {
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
  const { now, limits, flow, kpis, sources, balances, automation, byExecutor, slack } = view.status;
  const musts = todoBoard().weeklyTasks.filter((t) => t.group === TOP_GROUP);
  const thisWeek = flow.outcomes.at(-1);
  const review = now.overdue.filter(c => c.annual);
  const active = now.overdue.filter(c => !c.annual);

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
        <StatCard label="効果判定の期限超過" value={now.overdueEffects.length} sub="改善施策の判定待ちのうち期日を過ぎたもの" tone={now.overdueEffects.length ? "bad" : "good"} />
        <StatCard label="作業の期限超過" value={now.overdue.length} sub={`バックログ ${active.length}・年間計画 ${review.length}`} tone={now.overdue.length ? "warn" : "good"} />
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
        footer="新規採用は、初めて台帳に載った週で数えます。記録を残さずに消えた作業は、下の収支の「記録なし」に出ます。"
      />

      <PanelCard title="枚数の収支" description="減った枚数を、実装で終えた分とそれ以外に分けます。整理や年間計画への移動で減っただけの期間は、新規 ÷ 実装が 1 を超えます。">
        <DataTable columns={["期間", "期首", "新規", "戻り", "実装完了", "整理・統合", "見送り", "年間計画へ", "記録なし", "期末", "新規 ÷ 実装", "完了までの日数"]}>
          {balances.length ? (
            balances.map((b) =>
              b.reconciled ? (
                <Row key={b.days}>
                  <Cell nowrap>直近 {b.days} 日</Cell>
                  <Cell>{b.opening}</Cell>
                  <Cell>{b.entered.new}</Cell>
                  <Cell>{b.entered.fromAnnual + b.entered.reopened}</Cell>
                  <Cell>{b.out.delivered}</Cell>
                  <Cell>{b.out.cleanup + b.out.merged}</Cell>
                  <Cell>{b.out.dropped}</Cell>
                  <Cell>{b.out.annual}</Cell>
                  <Cell>{b.out.unrecorded + b.out.other}</Cell>
                  <Cell>{b.closing}</Cell>
                  <Cell>{b.newPerDelivered?.toFixed(2) ?? "—"}</Cell>
                  <Cell nowrap muted>{b.lead.median === null ? "—" : `中央 ${b.lead.median}・9 割 ${b.lead.p90}`}</Cell>
                </Row>
              ) : (
                <EmptyRow key={b.days} colSpan={12}>直近 {b.days} 日は収支が合わないので出しません</EmptyRow>
              ),
            )
          ) : (
            <EmptyRow colSpan={12}>未測定 (git の履歴が足りません)</EmptyRow>
          )}
        </DataTable>
      </PanelCard>

      <PanelCard title="担当ごとの枚数" description="待ちは、判断・承認・ログイン・時期のどれかを待っている枚数です。">
        <DataTable columns={["担当", "枚数", "待ち", "長期滞留"]}>
          {byExecutor.map((e) => (
            <Row key={e.executor}>
              <Cell>{e.executor}</Cell>
              <Cell>{e.total}</Cell>
              <Cell>{e.waiting}</Cell>
              <Cell>{e.aged}</Cell>
            </Row>
          ))}
        </DataTable>
      </PanelCard>

      <CardPanel
        title={`無人の処理が選べない作業 (${automation.blocked.length} 件)`}
        description={`${automation.runs ? `${automation.since} 以降に ${automation.runs} 回動き、${automation.handled} 件を扱って ${automation.closed} 件を閉じました。` : "実績は未測定です (実行の番号が付いた記録がまだありません)。"}Slack への通知は${slack.lastSentAt ? `最後に ${slack.lastSentAt.slice(0, 10)} に送れました。` : "送れた記録がありません。"}`}
        cards={automation.blocked}
        empty="ありません"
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

      {now.overdueEffects.length > 0 && (
        <PanelCard title="期限を過ぎた効果判定" description="対象期間と観測結果を確認してから、継続・変更・終了を記録します。">
          {now.overdueEffects.map(effect => (
            <Link className={`block ${LINK}`} key={effect.id} href={`/strategy/effects?id=${encodeURIComponent(effect.id)}`}>
              {effect.due}　{effect.id}
            </Link>
          ))}
        </PanelCard>
      )}
      {[
        { title: "期限を過ぎたバックログ", cards: active },
        { title: "確認日を過ぎた年間計画", cards: review },
      ].filter(group => group.cards.length).map(({ title, cards }) => (
        <Collapsible key={title}>
          <CollapsibleTrigger className="cursor-pointer font-medium">{title}（{cards.length}件）を開く・閉じる</CollapsibleTrigger>
          <CollapsibleContent>
            <CardPanel title={title} description="期日の古い順です。原票で待ち条件と最新の観測を照合します。"
              cards={cards.map(c => ({ ...c, reason: c.waits.length ? `待ち条件　${c.waits.join("・")}` : undefined }))} empty="ありません" />
          </CollapsibleContent>
        </Collapsible>
      ))}
      <CardPanel title={`長期滞留 (優先順に ${Math.min(LIST_MAX, now.aged.length)} / ${now.aged.length} 件)`} cards={now.aged.slice(0, LIST_MAX)} empty="ありません" />

      <p className="m-0 text-sm text-muted-foreground">
        アクセスと収益への貢献は
        <Link className={LINK} href="/strategy/status">経営状況</Link>と
        <Link className={LINK} href="/strategy/effects">効果の判定待ち</Link>で確かめます。
      </p>
    </>
  );
}
