/**
 * /content/geo の表示部品。Geo 分析・公開ライフサイクル・GIS カタログの 3 区画。
 * 読み込みは lib/server/geo-catalog.ts (`@stats47/data-configs/geo` と GIS カタログの R2 写し)。
 * 各部品は自分の見出し (Section) を持ち、ページは並べるだけにする (.claude/rules/admin-ui.md「ページの型と並べ方」)。
 */
import {
  BookOpenIcon,
  ClipboardListIcon,
  DatabaseIcon,
  HourglassIcon,
  ScaleIcon,
  TriangleAlertIcon,
} from "lucide-react";

import { Cell, DataGrid, DataTable, Row, StatCard, StatusBadge } from "@/components/admin-ui";
import { Grid, Section } from "@/components/layout-primitives";
import { ErrorNote } from "@/components/ops/primitives";
import { localSiteHref } from "@/lib/local-site";
import { geoWorkLabels, type GeoCatalogData } from "@/lib/server/geo-catalog";
import { hasError } from "@/lib/server/state-io";
import { PREFECTURE_COUNT } from "@stats47/area";

const LINK = "text-xs font-medium underline-offset-4 hover:underline";

const workTone = {
  ready: "good",
  "in-progress": "info",
  blocked: "bad",
  gated: "warn",
  candidate: "neutral",
} as const;
const lifecycleTone = {
  ready: "good",
  draft: "info",
  gated: "warn",
} as const;

function gisStateTone(status: string) {
  if (status === "acquired") return "good" as const;
  if (status === "analysis-source") return "info" as const;
  if (status === "ready-to-acquire" || status === "license-review") return "warn" as const;
  return "neutral" as const;
}

function formatBytes(value: number): string {
  if (value <= 0) return "—";
  return `${(value / 1024 / 1024).toFixed(value >= 100 * 1024 * 1024 ? 0 : 1)} MB`;
}

/** Geo 分析記事 (入力レイヤー・空間処理・配信 metric) */
export function GeoAnalyses({ data }: { data: GeoCatalogData }) {
  return (
    <Section title="分析記事" count={data.analyses.length}>
      <DataTable columns={["分析記事", "分類", "入力レイヤー", "空間処理", "途中artifact", "配信metric", "47県snapshot", "状態"]}>
        {data.analyses.map((analysis) => (
          <Row key={analysis.id}>
            <Cell>
              <div className="font-medium">{analysis.title}</div>
              <code className="font-mono text-xs text-muted-foreground">/geo/{analysis.slug}</code>
            </Cell>
            <Cell nowrap>
              <StatusBadge tone={analysis.analysisKind === "spatial-cross" ? "good" : "neutral"}>
                {analysis.analysisKind === "spatial-cross" ? "空間横断" : "入口"}
              </StatusBadge>
            </Cell>
            <Cell>
              <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                {analysis.sourceLayers.map((layer) => (
                  <div key={layer.id}>
                    {layer.label} · {layer.geometry} · {layer.usedInCalculation ? "計算入力" : "補助のみ"}
                  </div>
                ))}
              </div>
            </Cell>
            <Cell>
              <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                {analysis.spatialOperations.map((operation) => (
                  <div key={operation}>{operation}</div>
                ))}
              </div>
            </Cell>
            <Cell>
              {analysis.evidenceManifestReady ? (
                <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                  <div>
                    <StatusBadge tone={analysis.conservationChecks === PREFECTURE_COUNT ? "good" : "bad"}>
                      {analysis.detailAreas}県 / 保存則{analysis.conservationChecks}件
                    </StatusBadge>
                  </div>
                  {analysis.evidenceStages.map((stage) => (
                    <div key={stage.id}>
                      {stage.label} · {stage.role}
                    </div>
                  ))}
                  <div>最大 {formatBytes(analysis.maxDetailBytes)}</div>
                </div>
              ) : (
                <StatusBadge tone="neutral">県別artifactなし</StatusBadge>
              )}
            </Cell>
            <Cell>
              <StatusBadge>{analysis.dataKind}</StatusBadge>
              <code className="mt-1 block font-mono text-xs text-muted-foreground">{analysis.dataKey}</code>
              <div className="mt-1 text-xs text-muted-foreground">{analysis.metricKeys.join(" / ")}</div>
            </Cell>
            <Cell nowrap>
              <StatusBadge tone={analysis.localSnapshotReady ? "good" : "bad"}>
                {analysis.localSnapshotReady ? `${analysis.expectedObservationCount}県・準備済み` : "ローカル未確認"}
              </StatusBadge>
            </Cell>
            <Cell nowrap>
              <StatusBadge tone={workTone[analysis.status]}>{geoWorkLabels[analysis.status]}</StatusBadge>
            </Cell>
          </Row>
        ))}
      </DataTable>
    </Section>
  );
}

/** Geo コンテンツ公開ライフサイクル */
export function GeoLifecycle({ data }: { data: GeoCatalogData }) {
  return (
    <Section
      title="Geoコンテンツ公開ライフサイクル"
      count={data.lifecycle.length}
      note="1分析をcanonical・テーマ・都道府県・ブログ・SNS・販売物へ接続。無料は結論と検証データ、有料は再現手順と加工済み成果物です。"
    >
      <DataTable columns={["分析", "無料canonical・データ", "テーマ・県別", "解説記事", "SNS", "販売物", "公開ゲート"]}>
        {data.lifecycle.map((content) => {
          return (
            <Row key={content.contentId}>
              <Cell>
                <div className="font-medium">{content.title}</div>
                <code className="font-mono text-xs text-muted-foreground">{content.contentId}</code>
                <div className="mt-1 text-xs text-muted-foreground">
                  公開順 #{content.launch.order} · {content.launch.role}
                </div>
                <div className="mt-1 text-xs text-muted-foreground">{content.launch.audience}</div>
              </Cell>
              <Cell>
                <StatusBadge tone={lifecycleTone[content.free.status]}>{content.free.status}</StatusBadge>
                <code className="mt-1 block font-mono text-xs text-muted-foreground">{content.free.canonicalPath}</code>
                <code className="block font-mono text-xs text-muted-foreground">{content.free.dataPath}</code>
              </Cell>
              <Cell>
                <div className="text-xs text-muted-foreground">{content.themeKeys.join(" / ")}</div>
                <code className="mt-1 block font-mono text-xs text-muted-foreground">{content.free.areaPathPattern}</code>
              </Cell>
              <Cell>
                <StatusBadge tone={lifecycleTone[content.editorial.status]}>{content.editorial.status}</StatusBadge>
                <code className="mt-1 block font-mono text-xs text-muted-foreground">{content.editorial.blogPath}</code>
                <div className="mt-1 text-xs text-muted-foreground">{content.editorial.suggestedTitle}</div>
              </Cell>
              <Cell>
                <StatusBadge tone={lifecycleTone[content.social.status]}>{content.social.status}</StatusBadge>
                <code className="mt-1 block font-mono text-xs text-muted-foreground">{content.social.canonicalPolicy}</code>
              </Cell>
              <Cell>
                {content.paid ? (
                  <>
                    <StatusBadge tone={content.paidHasBody ? "good" : lifecycleTone[content.paid.status]}>
                      {content.paidHasBody ? "本文あり" : content.paid.status}
                    </StatusBadge>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {content.paid.productId} · {content.paid.priceYen.toLocaleString("ja-JP")}円
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">{content.paid.readerOutcome}</div>
                  </>
                ) : (
                  <span className="text-xs text-muted-foreground">有料記事なし</span>
                )}
              </Cell>
              <Cell>
                <StatusBadge tone={content.publicationGates.length >= 5 ? "good" : "warn"}>{content.publicationGates.length}条件</StatusBadge>
                <div className="mt-1 text-xs text-muted-foreground">{content.publicationGates.at(-1)}</div>
                <div className="mt-1 text-xs text-muted-foreground">
                  評価 {content.launch.evaluationWindowDays}日 · {content.launch.stopCondition}
                </div>
              </Cell>
            </Row>
          );
        })}
      </DataTable>
    </Section>
  );
}

/** GIS 取得・ライセンスカタログ */
export function GisCatalog({ data }: { data: GeoCatalogData }) {
  return (
    <Section title="GIS取得・ライセンスカタログ">
      <a href={localSiteHref("/geo/data-catalog")} className={`${LINK} self-start`}>
        サイト表示を確認 →
      </a>
      {hasError(data.gisCatalog) ? (
        <ErrorNote error={data.gisCatalog.error} />
      ) : (
        <>
          <Grid min="sm">
            <StatCard label="公式候補" icon={<BookOpenIcon />} value={String(data.gisCatalog.summary.candidateCatalog)} />
            <StatCard label="stats47登録" icon={<ClipboardListIcon />} value={String(data.gisCatalog.summary.registered)} />
            <StatCard
              label="R2取得"
              icon={<DatabaseIcon />}
              value={`${data.gisCatalog.summary.r2Acquired}/${data.gisCatalog.summary.registered}`}
              tone={data.gisCatalog.summary.registeredMissingR2 === 0 ? "good" : "warn"}
            />
            <StatCard label="利用条件確認" icon={<ScaleIcon />} value={String(data.gisCatalog.summary.licenseReview)} tone="warn" />
            <StatCard
              label="自動取得残"
              icon={<HourglassIcon />}
              value={String(data.gisCatalog.summary.readyToAcquire)}
              tone={data.gisCatalog.summary.readyToAcquire === 0 ? "good" : "warn"}
            />
            <StatCard
              label="公開条件不整合"
              icon={<TriangleAlertIcon />}
              value={String(data.gisCatalog.summary.complianceMismatches)}
              tone={data.gisCatalog.summary.complianceMismatches === 0 ? "good" : "warn"}
            />
          </Grid>
          <DataGrid
            columns={[
              { id: "data", header: "ID・データ", sortable: true },
              { id: "shape", header: "形状・範囲", nowrap: true },
              { id: "license", header: "ライセンス", sortable: true, nowrap: true },
              { id: "state", header: "取得状態", sortable: true, nowrap: true },
              { id: "r2", header: "R2実体", nowrap: true },
              { id: "used", header: "GeoAI利用" },
            ]}
            rows={data.gisCatalog.items
              .filter((item) => item.registered)
              .map((item) => ({
                id: item.dataId,
                cells: [
                  <div key="d">
                    <div className="font-medium">{item.name}</div>
                    <code className="font-mono text-xs text-muted-foreground">{item.dataId}</code>
                  </div>,
                  <span key="s" className="text-muted-foreground">
                    {item.geometryType ?? "—"} / {item.coverage ?? "—"}
                  </span>,
                  item.license ?? "未確認",
                  <StatusBadge key="st" tone={gisStateTone(item.state)}>
                    {item.state}
                  </StatusBadge>,
                  <div key="r" className="text-muted-foreground">
                    {item.r2.fileCount > 0 ? `${item.r2.fileCount} files / ${formatBytes(item.r2.totalBytes)}` : "—"}
                    {item.compliance.publicMirrorPolicyMismatch ? <div className="text-xs font-semibold text-warning">公開条件要確認</div> : null}
                  </div>,
                  item.usedInAnalyses.join(" / ") || "未使用",
                ],
                sort: [item.name, null, item.license ?? null, item.state, null, null],
                search: `${item.name} ${item.dataId} ${item.state}`,
                facet: item.state,
                tone: item.compliance.publicMirrorPolicyMismatch ? ("warn" as const) : undefined,
              }))}
            searchPlaceholder="データ名・ID・状態で絞り込み"
          />
        </>
      )}
    </Section>
  );
}
