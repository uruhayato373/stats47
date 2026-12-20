import { NextWeek } from "@/components/sns/next-week";
import { nextWeek } from "@/lib/server/next-week";
import { ErrorNote, PageHeading } from "@/components/ops/primitives";
import { SnsReferrals } from "@/components/sns/sns-referrals";
import { SnsImpact } from "@/components/sns/sns-impact";
import { snsImpact } from "@/lib/server/sns-impact";
import { hasError } from "@/lib/server/state-io";
import { SnsSummary } from "@/components/sns/sns-summary";
import { SnsView } from "@/components/sns/sns-view";
import { datasetPath } from "../../../../config/datasets.mjs";

export const dynamic = "force-dynamic";
export const metadata = { title: "SNS 投稿台帳 — stats47 admin" };

/** SNS 投稿台帳 (型 B: 一覧)。件数の要約 → 推移 → 投稿の一覧。下書きは画像を確認しながら本文を編集できる。 */
export default function SnsPage() {
  const impact = snsImpact();
  return (
    <>
      <PageHeading title="SNS 投稿台帳" source={datasetPath("sns.posts")} accessLabel="下書き編集・次週案の個別承認と予約" />
      {hasError(impact) ? <ErrorNote error={impact.error} /> : <SnsImpact {...impact} />}
      {!hasError(impact) && <NextWeek {...nextWeek(impact.rows)} />}
      <SnsReferrals />
      <SnsSummary />
      <SnsView />
    </>
  );
}
