import { DatabaseIcon, ListChecksIcon, SigmaIcon, TriangleAlertIcon } from "lucide-react";

import { Cell, DataTable, Row, StatCard, StatusBadge } from "@/components/admin-ui";
import { Grid, Section } from "@/components/layout-primitives";
import { ErrorNote, Freshness, PageHeading } from "@/components/ops/primitives";
import { hasError } from "@/lib/server/state-io";
import { qualitySummary, r2Freshness } from "@/lib/server/quality";
import { datasetPath } from "../../../../../config/datasets.mjs";

export const dynamic = "force-dynamic";
export const metadata = { title: "品質 — stats47 admin" };

/** 品質 (型 A: 概況)。数値タイル → キュー別の表 → R2 配信データの鮮度 */
export default function QualityPage() {
  const { queues, queuesWithDefects } = qualitySummary();
  const missing = queues.filter((q) => !q.exists);
  const r2 = r2Freshness();

  return (
    <>
      <PageHeading title="品質" source={`各監査キューの真実源 ・ ${datasetPath("ci.health")}`}>
        <p className="max-w-4xl text-sm text-muted-foreground">欠陥が残っている監査キューはどれか、配信データ (R2) は更新され続けているか。</p>
      </PageHeading>

      <Grid min="sm">
          <StatCard label="監査キュー" icon={<ListChecksIcon />} value={queues.length} sub={`未生成 ${missing.length}`} />
          <StatCard
            label="欠陥が残るキュー"
            icon={<TriangleAlertIcon />}
            value={queuesWithDefects}
            tone={queuesWithDefects > 0 ? "warn" : "good"}
          />
          <StatCard
            label="欠陥の合計"
            icon={<SigmaIcon />}
            value={queues.reduce((s, q) => s + (q.defects ?? 0), 0)}
            tone={queues.some((q) => (q.defects ?? 0) > 0) ? "warn" : "good"}
          />
          <StatCard
            label="R2 の鮮度切れ"
            icon={<DatabaseIcon />}
            value={hasError(r2) ? "—" : r2.problemCount}
            tone={hasError(r2) ? "neutral" : r2.problemCount > 0 ? "warn" : "good"}
            sub={hasError(r2) ? undefined : `対象 ${r2.rows.length} key`}
          />
      </Grid>

      <Section title="キュー別" count={queues.length}>
        <DataTable columns={["キュー", "対象", "欠陥", "内訳", "鮮度", "記事数 (記録 → 現行)", "担当と作り直し方", "真実源"]}>
          {queues.map((q) => (
            <Row key={q.key}>
              <Cell nowrap>{q.label}</Cell>
              <Cell nowrap muted>{q.total ?? "—"}</Cell>
              <Cell nowrap>
                {q.error ? (
                  <StatusBadge tone="bad">読取失敗</StatusBadge>
                ) : !q.exists ? (
                  <StatusBadge>未生成</StatusBadge>
                ) : q.defects === null ? (
                  <span className="text-muted-foreground">—</span>
                ) : (
                  <StatusBadge tone={q.defects > 0 ? "warn" : "good"}>
                    {q.defects} {q.defectLabel}
                  </StatusBadge>
                )}
              </Cell>
              <Cell muted>{q.error ?? q.detail ?? ""}</Cell>
              <Cell nowrap>
                {q.rebuild === null ? <span className="text-muted-foreground">その場で計算</span> : <Freshness iso={q.generatedAt} />}
              </Cell>
              <Cell nowrap>
                {q.articles ? (
                  <StatusBadge tone={q.articles.recorded === q.articles.current ? "good" : "warn"}>
                    {q.articles.recorded.toLocaleString()} → {q.articles.current.toLocaleString()}
                  </StatusBadge>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </Cell>
              <Cell muted>
                {q.owner}
                {q.rebuild ? <code className="block break-all font-mono text-xs">{q.rebuild}</code> : null}
              </Cell>
              <Cell muted>
                <code className="font-mono text-xs">{q.file}</code>
              </Cell>
            </Row>
          ))}
        </DataTable>
        <p className="text-xs text-muted-foreground">
          鮮度が古いキューの数字は「現在の欠陥数」ではありません。記事数が現行と違うキューは、増えた記事をまだ調べていません。
          ブログ品質の詳細は{" "}
          <a href="/strategy/status" className="font-medium underline-offset-4 hover:underline">
            プロジェクト現況
          </a>{" "}
          の must-fix 一覧を参照。
        </p>
      </Section>

      <Section title="R2 配信データの鮮度" count={hasError(r2) ? undefined : r2.rows.length}>
        {hasError(r2) ? (
          <ErrorNote error={r2.error} />
        ) : (
          <>
            <DataTable columns={["key", "状態", "経過", "上限", "更新が止まると"]}>
              {r2.rows.map((r) => (
                <Row key={r.key}>
                  <Cell>
                    <code className="break-all font-mono text-xs">{r.key}</code>
                  </Cell>
                  <Cell nowrap>
                    <StatusBadge tone={r.status === "fresh" ? "good" : "warn"}>{r.status === "fresh" ? "新しい" : "古い・不明"}</StatusBadge>
                  </Cell>
                  <Cell nowrap muted>
                    {r.ageDays !== null ? `${Math.floor(r.ageDays)} 日` : "—"}
                  </Cell>
                  <Cell nowrap muted>
                    {r.maxAgeDays !== null ? `${r.maxAgeDays} 日` : "—"}
                  </Cell>
                  <Cell muted>{r.why ?? ""}</Cell>
                </Row>
              ))}
            </DataTable>
            <p className="text-xs text-muted-foreground">
              取得 <Freshness iso={r2.generatedAt} />。上限を超えるか、時刻が読めない key を「古い・不明」に数える。更新は週次レビューの CI の健全性が行う。
            </p>
          </>
        )}
      </Section>
    </>
  );
}
