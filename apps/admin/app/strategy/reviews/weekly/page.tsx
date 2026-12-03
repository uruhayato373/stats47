import { ReviewPage } from "../review-parts";

export const dynamic = "force-dynamic";
export const metadata = { title: "週次レビュー記録 — stats47 admin" };

/** 戦略 ＞ レビュー ＞ 週次。回を選ぶと、その回の実施状況・手順・判断が出る (判定は review-cadence.mjs)。 */
export default function Page({ searchParams }: { searchParams: Promise<{ run?: string }> }) {
  return <ReviewPage cadence="weekly" searchParams={searchParams} />;
}
