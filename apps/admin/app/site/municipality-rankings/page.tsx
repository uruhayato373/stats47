import { SITE } from "@stats47/types";

import Link from "next/link";

import { Cell, DataGrid, DataTable, PanelCard, Row, StatCard, StatusBadge, type GridColumn, type GridRow } from "@/components/admin-ui";
import { ErrorNote, PageHeading } from "@/components/ops/primitives";
import { Grid, Stack } from "@/components/layout-primitives";
import { MUNICIPALITY_STATUS_LABEL, type MunicipalityRow, type MunicipalityStatus } from "@/lib/municipality-ranking-board";
import { municipalityRankingBoard, prefectureWaveBoard, schoolIndicatorSearch } from "@/lib/server/municipality-ranking-board";
import { hasError } from "@/lib/server/state-io";

export const dynamic = "force-dynamic";
export const metadata = { title: "市区町村ランキング — stats47 admin" };

const LINK = "font-medium underline-offset-4 hover:underline";
const SOURCE = "ページ索引 + 市区町村の転送の台帳 + 解説の置き場 + GSC";

const COLUMNS: GridColumn[] = [
  { id: "title", header: "ランキング", sortable: true },
  { id: "status", header: "公開", sortable: true, nowrap: true },
  { id: "prefecture", header: "都道府県版", sortable: true, nowrap: true },
  { id: "ai", header: "解説", sortable: true, nowrap: true },
  { id: "clicks", header: "クリック", numeric: true, sortable: true },
  { id: "impressions", header: "表示回数", numeric: true, sortable: true },
];

function toRow(r: MunicipalityRow): GridRow {
  const status = MUNICIPALITY_STATUS_LABEL[r.status];
  return {
    id: r.key,
    facet: r.status,
    search: `${r.title} ${r.key}`,
    sort: [r.title, status, r.hasPrefecture ? 1 : 0, r.hasAiContent ? 1 : 0, r.traffic?.clicks ?? null, r.traffic?.impressions ?? null],
    cells: [
      <a key="title" className={LINK} href={`${SITE.origin}${r.href}`} target="_blank" rel="noreferrer">
        {r.title}
      </a>,
      <StatusBadge key="status" tone={r.status === "published" ? "good" : "warn"}>
        {status}
      </StatusBadge>,
      r.hasPrefecture ? "あり" : "—",
      r.hasAiContent ? "あり" : "—",
      r.traffic?.clicks ?? "—",
      r.traffic?.impressions ?? "—",
    ],
  };
}

const WAVE_STATE = { "not-recorded": "未取得", "before-release": "公開前", partial: "公開日を含む", full: "" } as const;

/** 県内版を出した時期ごとの週別の検索。束どうしは公開からの日数が違うので足さない */
function PrefectureWaves() {
  const waves = prefectureWaveBoard();
  if (hasError(waves)) return <ErrorNote error={waves.error} />;
  if (!waves.length) return null;
  return (
    <PanelCard id="waves" title="県内版の公開時期別" description="確定 7 日・GSC・全世界。上段はクリック / 表示、下段は記録に出たページ数。公開からの日数が違うので時期どうしは足さない。">
      <DataTable columns={["公開日", "指標", "ページ", ...waves[0].weeks.map((w) => `${w.week.slice(5)}（〜${w.periodEnd.slice(5)}）`), "判定日"]}>
        {waves.map((wave) => (
          <Row key={wave.id}>
            <Cell nowrap>{wave.releasedAt}</Cell>
            <Cell nowrap>{wave.metrics}</Cell>
            <Cell nowrap>{wave.pages.toLocaleString("ja-JP")}</Cell>
            {wave.weeks.map((w) => (
              <Cell key={w.week} nowrap>
                {w.clicks === null || w.impressions === null ? null : <div>{w.clicks.toLocaleString("ja-JP")} / {w.impressions.toLocaleString("ja-JP")}</div>}
                <div className="text-xs text-muted-foreground">{[w.shown === null ? null : `${w.shown.toLocaleString("ja-JP")} ページ`, WAVE_STATE[w.state as keyof typeof WAVE_STATE]].filter(Boolean).join("・")}</div>
              </Cell>
            ))}
            <Cell nowrap>{wave.judge?.state === "waiting" ? wave.judge.judgeOn : wave.judge?.state === "expand" ? "判定済み（全国版の平均以上）" : wave.judge?.state === "stop" ? "判定済み（全国版の平均未満）" : "未設定"}</Cell>
          </Row>
        ))}
      </DataTable>
    </PanelCard>
  );
}

function SchoolIndicators() {
  const data = schoolIndicatorSearch();
  if (hasError(data)) return <ErrorNote error={data.error} />;
  return (
    <PanelCard id="school" title="学校の 2 指標" description={`28 日・GSC・全世界。${data.before.periodStart}〜${data.before.periodEnd} と ${data.after.periodStart}〜${data.after.periodEnd}`}>
      <DataTable columns={["指標", "ページ", "クリック", "表示"]}>
        {data.items.flatMap((item) => [
          { ...item.own, name: item.label, role: item.own.published ? "公開" : "市区町村版は未作成" },
          ...item.parts.map((part) => ({ ...part, name: item.label, role: "材料" })),
        ]).map((r) => {
          const values = (field: "clicks" | "impressions") => (r.published ? [r.search.before, r.search.after].map((v) => v?.[field].toLocaleString("ja-JP") ?? "記録なし").join(" → ") : "—");
          return (
            <Row key={r.name + r.key}>
              <Cell>{r.name}</Cell>
              <Cell>{r.published ? <Link className={LINK} href={`/site/page-audit?tab=decline&url=${encodeURIComponent(r.href)}`}>{r.title}</Link> : null} <StatusBadge>{r.role}</StatusBadge></Cell>
              <Cell nowrap>{values("clicks")}</Cell>
              <Cell nowrap>{values("impressions")}</Cell>
            </Row>
          );
        })}
      </DataTable>
    </PanelCard>
  );
}

/** 市区町村ランキングの管理 (型 B)。どの市区町村ランキングが公開され、読まれ、都道府県版と解説を持つか */
export default function MunicipalityRankingsPage() {
  const board = municipalityRankingBoard();
  if (hasError(board)) {
    return (
      <>
        <PageHeading title="市区町村ランキング" source={SOURCE} />
        <ErrorNote error={board.error} />
      </>
    );
  }
  const { summary } = board;
  return (
    <>
      <PageHeading title="市区町村ランキング" source={SOURCE}>
        <p className="m-0 text-sm text-muted-foreground">どの市区町村ランキングが公開され、読まれ、都道府県版と解説を持つか。</p>
      </PageHeading>
      <Stack>
        <Grid min="sm">
          <StatCard label="公開の指標" value={summary.published.toLocaleString("ja-JP")} sub={`うち都道府県版なし ${summary.municipalityOnly.toLocaleString("ja-JP")}`} />
          <StatCard label="未公開の指標" value={summary.unpublished.toLocaleString("ja-JP")} />
          <StatCard label="直近 28 日にクリックがあった指標" value={summary.withClicks?.toLocaleString("ja-JP") ?? "—"} />
          <StatCard label="解説がある指標" value={summary.withAiContent.toLocaleString("ja-JP")} />
        </Grid>
        <PrefectureWaves />
        <SchoolIndicators />
        {board.gscError ? <ErrorNote error={`GSC: ${board.gscError}`} /> : null}
        <DataGrid
          columns={COLUMNS}
          rows={board.rows.map(toRow)}
          searchPlaceholder="指標を検索…"
          facets={(Object.keys(MUNICIPALITY_STATUS_LABEL) as MunicipalityStatus[]).map((status) => ({ value: status, label: MUNICIPALITY_STATUS_LABEL[status] }))}
        />
      </Stack>
    </>
  );
}
