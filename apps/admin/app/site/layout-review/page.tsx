import type { Metadata } from "next";
import Link from "next/link";

import { PanelCard, StatusBadge } from "@/components/admin-ui";
import { Stack } from "@/components/layout-primitives";
import { PageHeading } from "@/components/ops/primitives";
import { baselineFor, type LayoutScenario, layoutReviewManifest, LAYOUT_REVIEW_ROOT } from "@/lib/server/layout-review";
import { buttonVariants } from "@stats47/components";

export const metadata: Metadata = {
  title: "レイアウト確認 — stats47 管理コンソール",
};

export const dynamic = "force-dynamic";

const DEFAULT_WIDTH = 768;

const SCENARIO_LABEL: Record<LayoutScenario | "before", string> = {
  before: "変更前",
  now: "現在",
  hide: "案 1: 積まれた右レールの広告を出さない",
  row: "案 2: 本文のセルと同じ全幅の行にする",
};

function shotUrl(file: string) {
  return `/api/layout-review/${file.split("/").map(encodeURIComponent).join("/")}`;
}

function filterHref(width: number, page?: string) {
  return `/site/layout-review?width=${width}${page ? `&page=${page}` : ""}`;
}

/**
 * 広告の配置を画面の幅ごとに目で確かめる。型 B (一覧): ページごとに、今のままと案 1・案 2 の撮影を横に並べる。
 * 撮影はローカルの開発サーバーから撮る (`npm run dev:web:ad-preview` のあと `npm run layout:review`)。
 */
export default async function LayoutReviewPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const manifest = layoutReviewManifest();
  const baseline = layoutReviewManifest(true);
  if (!manifest) {
    return (
      <>
        <PageHeading title="レイアウト確認" source={LAYOUT_REVIEW_ROOT} />
        <PanelCard title="配置案はまだ撮影していません">
          <p className="m-0 text-sm">
            <Link className="underline" href="/ads/layout">現行の広告配置と枠別実績を見る</Link>。配置案の比較には、広告の在庫を代わりの広告で満たした開発サーバーを起動し (npm run dev:web:ad-preview)、撮影します (npm run layout:review)。
          </p>
        </PanelCard>
      </>
    );
  }

  const width = manifest.widths.includes(Number(params.width)) ? Number(params.width) : (manifest.widths.includes(DEFAULT_WIDTH) ? DEFAULT_WIDTH : manifest.widths[0]);
  const pageFilter = manifest.pages.some((p) => p.id === params.page) ? params.page : undefined;
  const pages = manifest.pages.filter((p) => !pageFilter || p.id === pageFilter);

  return (
    <>
      <PageHeading title="レイアウト確認" source={LAYOUT_REVIEW_ROOT} />
      <Stack>
        <p className="m-0 text-sm text-muted-foreground">
          現在 {manifest.version ?? "版不明"} · {new Date(manifest.generatedAt).toLocaleString("ja-JP")} に {manifest.baseUrl} から撮影。赤い枠は AdSense の代わりの表示、橙の枠は PR のバナー。
          同じURLと幅だけを比較します。高さは最大16,000pxです。
        </p>
        <p className="m-0 text-sm">
          {baseline
            ? `変更前 ${baseline.version ?? "版不明"} · ${new Date(baseline.generatedAt).toLocaleString("ja-JP")} 撮影。`
            : "変更前は npm run layout:review -- --baseline で保存できます。"}
          <Link className="underline" href="/site/page-audit?tab=impact">公開前後の操作と広告収益を比較</Link>
        </p>
        <div className="flex flex-wrap gap-2">
          {manifest.widths.map((w) => (
            <Link key={w} href={filterHref(w, pageFilter)} className={buttonVariants({ variant: w === width ? "default" : "outline", size: "sm" })}>
              {w}px
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={filterHref(width)} className={buttonVariants({ variant: pageFilter ? "outline" : "default", size: "sm" })}>
            全てのページ
          </Link>
          {manifest.pages.map((p) => (
            <Link key={p.id} href={filterHref(width, p.id)} className={buttonVariants({ variant: p.id === pageFilter ? "default" : "outline", size: "sm" })}>
              {p.label}
            </Link>
          ))}
        </div>
        {pages.map((p) => {
          const measure = manifest.measures.find((m) => m.page === p.id && m.width === width);
          const previous = baselineFor(baseline, p, width);
          const current = manifest.shots.filter((s) => s.page === p.id && s.width === width);
          const shots = previous ? [previous, ...current] : current;
          return (
            <PanelCard
              key={p.id}
              id={p.id}
              title={`${p.label} (${width}px)`}
              description={
                measure
                  ? `${p.path} · ページ枠 ${measure.shellWidth ?? "—"}px · 本文の広告 ${measure.bodyAds} · 右レールの広告 ${measure.railAds}`
                  : p.path
              }
              action={
                measure ? (
                  <StatusBadge tone={measure.railStacked ? "warn" : "neutral"}>{measure.railStacked ? "右レールは本文の下" : "右レールは本文の横"}</StatusBadge>
                ) : null
              }
            >
              {measure && measure.overflow !== undefined && (
                <p className="mb-2 text-sm">
                  横にはみ出す幅 {measure.overflow}px · 見出しの上端 {measure.firstHeading == null ? "未検出" : `${measure.firstHeading}px`}
                  {" · "}最初の広告枠 {measure.firstAd == null ? "未検出" : `${measure.firstAd}px`}
                  {baseline && !previous && " · 同条件の変更前画像なし"}
                </p>
              )}
              <div className={shots.length > 1 ? "grid gap-3 lg:grid-cols-2" : "grid max-w-3xl gap-3"}>
                {shots.map((shot) => (
                  <div key={shot.file} className="flex min-w-0 flex-col gap-1">
                    <a href={shotUrl(shot.file)} target="_blank" rel="noreferrer" className="text-xs text-muted-foreground underline underline-offset-4">
                      {SCENARIO_LABEL[shot.scenario]} · {shot.height}px{shot.height === 16000 ? "（撮影上限）" : ""}
                    </a>
                    <div
                      role="region"
                      aria-label={`${p.label} ${SCENARIO_LABEL[shot.scenario]}のスクロール`}
                      tabIndex={0}
                      className="max-h-[80vh] overflow-y-auto border focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- ローカルの撮影画像をそのまま見せる */}
                      <img src={shotUrl(shot.file)} alt={`${p.label} ${width}px ${SCENARIO_LABEL[shot.scenario]}`} loading="lazy" className="block w-full" />
                    </div>
                  </div>
                ))}
              </div>
            </PanelCard>
          );
        })}
      </Stack>
    </>
  );
}
