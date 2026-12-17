import Link from "next/link";
import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger, Input, NativeSelect } from "@stats47/components";
import { Cell, DataTable, Row, StatCard, StatusBadge } from "@/components/admin-ui";
import { Grid, Section, Stack } from "@/components/layout-primitives";
import { PageHeading } from "@/components/ops/primitives";
import { expansionSummary, groups } from "@/lib/server/expansion";
import { datasetPath } from "../../../../../config/datasets.mjs";

export const dynamic = "force-dynamic";
export const metadata = { title: "指標の拡充候補 — stats47 admin" };
const PAGE = "/data/expansion";
const SIZE = 30;
const link = "font-medium underline underline-offset-4";
const traffic = (g?: { clicks: number; impressions: number } | null) =>
  g ? g.clicks.toLocaleString("ja-JP") + " / " + g.impressions.toLocaleString("ja-JP") : "未観測";

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const group = typeof params.group === "string" && Object.hasOwn(groups, params.group) ? params.group : "";
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const { rows, checkedAt, period } = expansionSummary();
  const count = (key: string) => rows.filter(r => r.group === key).length;
  const filtered = rows.filter(r => (!group || group === r.group) && r.search.includes(q.toLowerCase()));
  const pages = Math.max(1, Math.ceil(filtered.length / SIZE));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(params.page) || 1)));
  const url = (n: number) => PAGE + "?" + new URLSearchParams({ q, group, page: String(n) });
  const first = (page - 1) * SIZE;
  return (
    <Stack gap="lg">
      <PageHeading title="指標の拡充候補" source={datasetPath("estat.expansion-queue") + " + " + datasetPath("estat.expansion-audit")}>
        社会・人口統計体系の県別の候補を市区町村版・調査・掲載先と照合。検査日 {new Date(checkedAt).toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo" })}。
        検証通過は取り込み試験の結果です。公開前に集計定義と重複を確認してください。
      </PageHeading>
      <Grid min="sm">
        <StatCard label="未作成" value={rows.length - count("pilot")} sub={`再検査 ${count("stale")} 件`} />
        <StatCard label="県版追加・検証通過" value={count("ready")} sub="既存の年範囲で最新47県" tone="good" />
        <StatCard label="県版追加・年の差" value={count("years")} sub="年範囲の変更試験あり" tone="warn" />
        <StatCard label="県版追加・要確認" value={count("hold")} sub="同名・集計定義・欠測など" />
        <StatCard label="県の検索実績を確認" value={rows.filter(r => r.measured).length + " / " + count("pilot")} sub="作成・公開済みのうち確定28日分" />
      </Grid>
      <Section title="候補と検索実績" count={filtered.length}>
        <p className="text-sm text-muted-foreground">{`GSC ${period ? period.periodStart + " 〜 " + period.periodEnd : "確定28日分なし"}。市のクリック数、表示回数、台帳の優先度順。県は追跡開始翌日以降の28日間で判定します。`}</p>
        <form action={PAGE} className="flex flex-wrap gap-2">
          <NativeSelect name="group" defaultValue={group} aria-label="候補の種類">
            <option value="">全区分（{rows.length}）</option>
            {Object.entries(groups).map(([key, title]) => <option key={key} value={key}>{title}（{count(key)}）</option>)}
          </NativeSelect>
          <Input name="q" aria-label="候補を検索" className="w-72" placeholder="指標名・調査・表ID・保留理由・掲載先" defaultValue={q} />
          <Button type="submit" variant="outline">絞り込む</Button>
          <Link className="self-center text-sm underline" href={PAGE}>解除</Link>
        </form>
        {filtered.length ? (
          <DataTable columns={["指標・表IDと項目", "区分・判定", "47県充足年", "クリック / 表示回数", "出典と掲載先"]}>
            {filtered.slice(first, first + SIZE).map(r => (
              <Row key={r.id}>
                <Cell className="min-w-48">
                  <div className="font-medium">{r.title}{r.unit && "（" + r.unit + "）"}</div>
                  <a className={link} href={"https://www.e-stat.go.jp/dbview?sid=" + r.statsDataId}>{r.id}</a>
                  <div className="text-muted-foreground">{r.cityMetricKey ?? r.key}</div>
                </Cell>
                <Cell className="min-w-40">
                  <StatusBadge tone={r.group === "ready" ? "good" : r.group === "stale" || r.check?.issues.length ? "warn" : "info"}>{groups[r.group]}</StatusBadge>
                  <div>{r.check?.issues.join("・")}</div>
                  {r.check?.extension && <div>延長試験 {r.check.extension.status === "ok" ? "成功" : "要確認"}・市の追加 {r.check.extension.added} 行</div>}
                  {r.trackedSince && <div>追跡開始 {r.trackedSince}</div>}
                  {r.status === "generated" && <div>未公開</div>}
                </Cell>
                <Cell nowrap>{r.check?.year ?? "—"}{r.check?.extension && <div>現設定 {r.check.testedYear}</div>}</Cell>
                <Cell nowrap>
                  {r.city && <div><a className={link} href={r.city}>市</a> {traffic(r.demand)}</div>}
                  {r.pref && <div><a className={link} href={r.pref}>県</a> {traffic(r.measured)}</div>}
                  {!r.city && !r.pref && "—"}
                </Cell>
                <Cell className="min-w-40">
                  {r.sources.map(s => <div key={s.id}><a className={link} href={s.url}>{s.name}</a></div>)}
                  {r.links.length > 0 && <Collapsible>
                    <CollapsibleTrigger className="cursor-pointer select-none">テーマ・記事 {r.links.length} 件</CollapsibleTrigger>
                    <CollapsibleContent>{r.links.map(p => <div key={p.url}><a className={link} href={p.url}>{p.title}</a></div>)}</CollapsibleContent>
                  </Collapsible>}
                </Cell>
              </Row>
            ))}
          </DataTable>
        ) : <p>一致する候補がありません。</p>}
        <nav aria-label="候補のページ" className="flex justify-center gap-4 text-sm">
          {page > 1 && <Link className={link} href={url(page - 1)}>前へ</Link>}
          {page} / {pages}
          {page < pages && <Link className={link} href={url(page + 1)}>次へ</Link>}
        </nav>
      </Section>
    </Stack>
  );
}
