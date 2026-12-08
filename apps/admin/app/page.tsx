import { KpiHeadline } from "@/components/home/kpi-headline";
import { NextMoves } from "@/components/home/next-moves";
import { PageHeading } from "@/components/ops/primitives";
import { readKpiSummary } from "@/lib/server/kpi";
import { hasError } from "@/lib/server/state-io";
import { isoWeekRange } from "@stats47/ops/metrics/periods.mjs";
import { datasetDir } from "../../../config/datasets.mjs";

export const dynamic = "force-dynamic";

/** トップ (型 A: 概況)。KGI (週次収益) → 重点 KPI の順。KPI の一覧は経営状況、各画面への入口は左のメニュー。 */
export default function HomePage() {
  // 見出しに、この画面の週と日付の範囲を 1 回だけ出す。週は KPI ツリーの週 (記録の週) で、収益・有料購入はこの 7 日。
  // 28 日の指標の期間は、増減のチップに乗せたときの詳細に出る
  const summary = readKpiSummary();
  const range = hasError(summary) ? null : isoWeekRange(summary.week);
  const md = (iso: string) => `${Number(iso.slice(5, 7))}月${Number(iso.slice(8, 10))}日`;
  return (
    <>
      <PageHeading
        title="管理コンソール"
        source={`${datasetDir("business.measurement-cycle")}/latest.json`}
        accessLabel="ローカル専用 (127.0.0.1)・完全読み取り専用"
      >
        {range && !hasError(summary) ? (
          <p className="text-lg font-medium">
            {md(range.monday)}〜{md(range.sunday)} <span className="text-sm font-normal text-muted-foreground">({summary.week})</span>
          </p>
        ) : null}
      </PageHeading>

      <KpiHeadline />
      <NextMoves />
    </>
  );
}
