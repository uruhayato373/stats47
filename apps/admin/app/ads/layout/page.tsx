import type { Metadata } from "next";
import { unitResults } from "@/lib/server/ad-unit-results";
import { hasError } from "@/lib/server/state-io";
import { DecisionNav } from "@/components/home/decisions";
import Link from "next/link";

import { Cell, DataTable, PanelCard, Row, StatusBadge } from "@/components/admin-ui";
import { Stack } from "@/components/layout-primitives";
import { PageHeading } from "@/components/ops/primitives";
import {
  AD_LAYOUT_ROOT,
  type AdLayoutManifest,
  type AdLayoutShot,
  latestAdLayoutManifest,
  type PlacementDefinition,
  placementDefinitions,
} from "@/lib/server/ad-layout";
import { buttonVariants } from "@stats47/components";
import { ADS_PLACEMENTS } from "../../../../../config/paths.mjs";

export const metadata: Metadata = {
  title: "広告の配置 — stats47 管理コンソール",
};

export const dynamic = "force-dynamic";

/** 手置きの AdSense を出す境界 (apps/web の MANUAL_AD_DESKTOP_ONLY_CLASS = md:block と同じ 768px) */
const DESKTOP_MIN_WIDTH = 768;
/**
 * 右レールが本文の横に出る画面の幅。右レールは Shell の幅 988px 以上で出る (RAIL_AD_BESIDE_BODY_ONLY_CLASS)。
 * 撮影の幅 (390 / 768 / 1440) のうち 1440 だけがこれに当たる (サイドバー 256px を引いても 988px を超える)
 */
const RAIL_MIN_WIDTH = 1280;

const REGION_LABEL: Record<string, string> = { body: "本文", rail: "右レール" };
const DEVICE_LABEL: Record<string, string> = { desktop: "デスクトップ", mobile: "モバイル" };

function shotUrl(date: string, file: string) {
  return `/api/ad-layout/${encodeURIComponent(date)}/${encodeURIComponent(file)}`;
}

function deviceOf(width: number) {
  return width >= DESKTOP_MIN_WIDTH ? "desktop" : "mobile";
}

/**
 * 台帳と撮影の AdSense のユニットの違い (その幅で出るはずの行だけと比べる)。
 * 条件付きの行 (condition) は出ないことがあるので、写っていなくても「条件付き」として分ける。
 */
type ExpectedUnit = { unit: string | null; slot: string; slotName: string; condition: string | null };

/** その幅で出るはずの AdSense の枠。広告の段は枠ごとに分け、2 枠目以降は本文の幅で出たり出なかったりするので条件付きにする */
function expectedAdsense(shot: AdLayoutShot, defs: PlacementDefinition[]): ExpectedUnit[] {
  return defs
    .filter((d) => d.devices.includes(deviceOf(shot.width)) && (d.region !== "rail" || shot.width >= RAIL_MIN_WIDTH))
    .flatMap((d): ExpectedUnit[] => {
      // 幅いっぱいの段を縦に複数持つ行 (ブログの本文の段) は、cells が上から順の段のユニット。2 つ目以降は見出しの数で出る
      if (d.provider === "adsense" && d.cells)
        return d.cells.map((c, i) => ({
          unit: c.unit,
          slot: d.slot,
          slotName: d.slotName,
          condition: i === 0 ? d.condition : "見出しの数で出る段 (見出しが足りない記事では出ない)",
        }));
      if (d.provider === "adsense") return [{ unit: d.unit, slot: d.slot, slotName: d.slotName, condition: d.condition }];
      if (!d.cells) return [];
      return d.cells.flatMap((c, i) =>
        c.kind === "adsense"
          ? [{ unit: c.unit, slot: "adsense-body", slotName: d.slotName, condition: i === 0 ? d.condition : "段の 2 枠目以降 (本文の幅で出る)" }]
          : [],
      );
    });
}

function adsenseDiff(shot: AdLayoutShot, defs: PlacementDefinition[]) {
  const expected = expectedAdsense(shot, defs);
  // ユニットが分かる枠はユニットで、分からない枠 (ブログ本文など) は枠の種類で突き合わせる
  const remaining = shot.ads.filter((a) => a.kind === "adsense");
  const missing: ExpectedUnit[] = [];
  // ユニットを決めていない段の枠 (ブログの末尾など) は、名前の決まった枠を当てた後に本文の残りの AdSense を当てる
  const ordered = [...expected.filter((d) => !(d.slot === "adsense-body" && !d.unit)), ...expected.filter((d) => d.slot === "adsense-body" && !d.unit)];
  for (const d of ordered) {
    const i = remaining.findIndex((a) =>
      d.slot === "adsense-body" && !d.unit ? a.region === "body" : (a.unit ?? a.slotType) === (d.unit ?? d.slot),
    );
    if (i >= 0) remaining.splice(i, 1);
    else missing.push(d);
  }
  return { missing, extra: remaining.map((a) => a.unit ?? a.label) };
}

function filterHref(pageType?: string) {
  return `/ads/layout${pageType ? `?page=${encodeURIComponent(pageType)}` : ""}`;
}

function ShotSummary({ shot, defs }: { shot: AdLayoutShot; defs: PlacementDefinition[] }) {
  if (shot.error) return <StatusBadge tone="bad">撮れなかった: {shot.error}</StatusBadge>;
  const { missing, extra } = adsenseDiff(shot, defs);
  const hardMissing = missing.filter((d) => !d.condition);
  const pr = shot.ads.filter((a) => a.kind === "pr").length;
  return (
    <div className="flex flex-wrap gap-1">
      <StatusBadge tone="neutral">AdSense {shot.ads.length - pr}・PR {pr}</StatusBadge>
      {hardMissing.length > 0 ? <StatusBadge tone="warn">台帳にあり写っていない {hardMissing.map((d) => d.unit ?? d.slotName).join("・")}</StatusBadge> : null}
      {missing.length > hardMissing.length ? <StatusBadge tone="neutral">条件付きで出ていない {missing.length - hardMissing.length}</StatusBadge> : null}
      {extra.length > 0 ? <StatusBadge tone="warn">台帳に無い {extra.join("・")}</StatusBadge> : null}
      {shot.truncated ? <StatusBadge tone="neutral">上から {shot.imageHeight}px まで (全体 {shot.pageHeight}px)</StatusBadge> : null}
    </div>
  );
}

/**
 * ページの種類 1 つ分。地域の単位を持つ種類 (テーマ: 全国・県別・日本・市区町村。2026-11-12 オーナー決定でテーマを 1 つの種類にまとめた) は、
 * 単位ごとに撮影と台帳の枠を並べる。台帳の枠は、その単位で出るもの (scopes が無いか、単位を含む) だけを照らす
 */
function PageTypePanel({ manifest, pageType, defs }: { manifest: AdLayoutManifest; pageType: AdLayoutManifest["pageTypes"][number]; defs: PlacementDefinition[] }) {
  const variants = pageType.scopes?.length ? pageType.scopes : [{ id: null, label: null, url: pageType.url }];
  return (
    <>
      {variants.map((v) => (
        <ScopePanel
          key={v.id ?? "all"}
          manifest={manifest}
          pageType={pageType}
          scope={v}
          defs={defs.filter((d) => !v.id || !d.scopes || d.scopes.includes(v.id))}
        />
      ))}
    </>
  );
}

function ScopePanel({
  manifest,
  pageType,
  scope,
  defs,
}: {
  manifest: AdLayoutManifest;
  pageType: AdLayoutManifest["pageTypes"][number];
  scope: { id: string | null; label: string | null; url: string };
  defs: PlacementDefinition[];
}) {
  const result = unitResults();
  const shots = manifest.widths.map((w) =>
    manifest.shots.find((s) => s.pageType === pageType.id && (s.scope ?? null) === scope.id && s.width === w),
  );
  return (
    <PanelCard
      id={scope.id ? `${pageType.id}-${scope.id}` : pageType.id}
      title={`${pageType.label}${scope.label ? `・${scope.label}` : ""} (${pageType.id})`}
      description={scope.url}
    >
      <div className="grid gap-3 lg:grid-cols-3">
        {manifest.widths.map((width, i) => {
          const shot = shots[i];
          return (
            <div key={width} className="flex min-w-0 flex-col gap-2">
              <div className="text-sm font-medium">{width}px</div>
              {shot ? <ShotSummary shot={shot} defs={defs} /> : <StatusBadge tone="neutral">未撮影</StatusBadge>}
              {shot?.image ? (
                <a href={shotUrl(manifest.date, shot.image)} target="_blank" rel="noreferrer" className="block max-h-[80vh] overflow-y-auto border">
                  {/* eslint-disable-next-line @next/next/no-img-element -- ローカルの撮影画像をそのまま見せる */}
                  <img src={shotUrl(manifest.date, shot.image)} alt={`${pageType.label}${scope.label ? `・${scope.label}` : ""} ${width}px`} loading="lazy" className="block w-full" />
                </a>
              ) : null}
            </div>
          );
        })}
      </div>

      {!hasError(result) && <DataTable columns={["撮影された手動枠",result.week+" 表示回数","視認率","推定収益"]}>
        {[...new Set(shots.flatMap(s=>s?.ads.flatMap(a=>a.kind==="adsense" && a.unit ? [a.unit] : [])??[]))].map(id=>{
          const r=result.units.get(id);
          return <Row key={id}><Cell>{id}</Cell><Cell>{r?.impressions?.toLocaleString("ja-JP")??"—"}</Cell>
            <Cell>{r?.visibility!=null?r.visibility.toFixed(1)+"%":"—"}</Cell>
            <Cell>{r?.earnings!=null?"¥"+r.earnings.toLocaleString("ja-JP"):"—"}</Cell></Row>;
        })}
      </DataTable>}
      <DataTable columns={["幅", "種類", "ユニット・中身", "場所", "上端 y", "幅 × 高さ"]}>
        {shots.flatMap((shot) =>
          shot
            ? shot.ads.map((ad, i) => (
                <Row key={`${shot.width}-${i}`}>
                  <Cell nowrap>{shot.width}px</Cell>
                  <Cell nowrap>{ad.kind === "adsense" ? "AdSense" : "PR"}</Cell>
                  <Cell>{ad.label}</Cell>
                  <Cell nowrap muted>
                    {REGION_LABEL[ad.region] ?? ad.region}
                  </Cell>
                  <Cell nowrap muted>
                    {ad.y.toLocaleString()}px
                  </Cell>
                  <Cell nowrap muted>
                    {ad.width} × {ad.height}
                  </Cell>
                </Row>
              ))
            : [],
        )}
      </DataTable>

      <DataTable columns={["台帳の枠", "場所", "位置", "ユニット", "出す画面", "条件"]}>
        {defs.map((d, i) => (
          <Row key={`${d.slot}-${i}`}>
            <Cell nowrap>{d.slotName}</Cell>
            <Cell nowrap muted>
              {REGION_LABEL[d.region] ?? d.region}
            </Cell>
            <Cell>{d.position}</Cell>
            <Cell nowrap muted>
              {d.cells ? d.cells.map((c) => (c.kind === "adsense" ? (c.unit ?? "AdSense") : "PR")).join(" / ") : (d.unit ?? "—")}
            </Cell>
            <Cell nowrap muted>
              {d.devices.map((v) => DEVICE_LABEL[v] ?? v).join("・") || "—"}
            </Cell>
            <Cell muted>{d.condition ?? "—"}</Cell>
          </Row>
        ))}
      </DataTable>
    </PanelCard>
  );
}

/**
 * /ads/layout — 広告の配置をページの種類 × 画面の幅のスクショで見る。型 B (一覧): ページの種類ごとに 3 幅を横に並べ、
 * 下に撮影で見つけた枠と広告の枠の台帳 (data/affiliate/ledger/placements.json) の定義を並べる。読み取り専用。
 * 撮影は開発サーバーから `npx tsx .claude/scripts/ads/capture-ad-layout.ts` (.local/ad-layout/<日付>/)。
 */
export default async function AdLayoutPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const manifest = latestAdLayoutManifest();
  if (!manifest) {
    return (
      <>
        <PageHeading title="広告の配置" source={`${AD_LAYOUT_ROOT}/<日付>/manifest.json + ${ADS_PLACEMENTS}`} />
        <PanelCard title="まだ撮影していません">
          <p className="m-0 text-sm">
            開発サーバーを起動し (npm run dev:web)、撮影します (npx tsx .claude/scripts/ads/capture-ad-layout.ts)。
          </p>
        </PanelCard>
      </>
    );
  }

  const results = unitResults();
  const definitions = placementDefinitions();
  const pageFilter = manifest.pageTypes.some((p) => p.id === params.page) ? params.page : undefined;
  const pageTypes = manifest.pageTypes.filter((p) => !pageFilter || p.id === pageFilter);
  const failed = manifest.shots.filter((s) => s.error).length;

  return (
    <>
      <PageHeading title="広告の配置" source={`${AD_LAYOUT_ROOT}/${manifest.date}/manifest.json + ${ADS_PLACEMENTS}`} />
      <DecisionNav />
      <Stack>
        <p className="text-sm">枠の数値は全ページ・全端末を合わせた週次実績です。同一枠は合算しないでください。自動広告や紐付けのない枠には収益を割り当てません。{hasError(results) && <span className="text-warning">{results.error}</span>}　<Link href="/site/layout-review" className="underline">配置案の比較</Link></p>
        <p className="m-0 text-sm text-muted-foreground">
          {new Date(manifest.generatedAt).toLocaleString("ja-JP")} に {manifest.baseUrl} から撮影 ({manifest.shots.length} 枚
          {failed > 0 ? `・撮れなかった ${failed} 枚` : ""})。赤い枠は AdSense (開発中は代わりの表示)、橙の枠は PR。PR の括弧の中は出ている案件の名前。
          広告の段は本文の幅で枠の数が変わる (608px 未満 1 枠・608px 以上 2 枠・916px 以上 3 枠) ので、2 枠目以降は条件付きとして照らす。
          右レールの AdSense は本文の横に右レールが出る幅 ({RAIL_MIN_WIDTH}px 以上) だけで照らす。
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href={filterHref()} className={buttonVariants({ variant: pageFilter ? "outline" : "default", size: "sm" })}>
            全ての種類
          </Link>
          {manifest.pageTypes.map((p) => (
            <Link key={p.id} href={filterHref(p.id)} className={buttonVariants({ variant: p.id === pageFilter ? "default" : "outline", size: "sm" })}>
              {p.label}
            </Link>
          ))}
        </div>
        {pageTypes.map((p) => (
          <PageTypePanel key={p.id} manifest={manifest} pageType={p} defs={definitions[p.id] ?? []} />
        ))}
      </Stack>
    </>
  );
}
