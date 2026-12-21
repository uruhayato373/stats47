import Link from "next/link";

import { Cell, DataTable, PanelCard, Row, StatusBadge, type Tone } from "@/components/admin-ui";
import { ErrorNote } from "@/components/ops/primitives";
import { type RolloutStatus, readRollout } from "@/lib/server/data-pack-rollout";
import { hasError } from "@/lib/server/state-io";

const TONE: Record<RolloutStatus, Tone> = {
  done: "good",
  prototype: "info",
  "awaiting-approval": "warn",
  "awaiting-observation": "warn",
  stopped: "neutral",
  "not-applicable": "neutral",
  incomplete: "bad",
};
const STATUS_ORDER: RolloutStatus[] = ["done", "prototype", "awaiting-approval", "awaiting-observation", "stopped", "not-applicable", "incomplete"];
const LABEL: Record<RolloutStatus, string> = {
  done: "完了", prototype: "試作済", "awaiting-approval": "承認待ち", "awaiting-observation": "観測待ち", stopped: "停止", "not-applicable": "不適用", incomplete: "未完了",
};
const pct = (v: number | null) => (v === null ? "—" : `${(v * 100).toFixed(2)}%`);
const num = (v: number | null) => (v === null ? "未計測" : v.toLocaleString());

/** 全件検収: 工程別の件数、商品×工程、商品別の実売・採算・次の作業、開発候補の採否、漏れ */
export function RolloutPanel() {
  const r = readRollout();
  if (hasError(r)) return <PanelCard id="rollout" title="データ商品の全件検収"><ErrorNote error={r.error} /></PanelCard>;
  const measure = new Map(r.measurement.products.map((m) => [m.productId, m]));
  const diff = r.baselineDiff;
  return (
    <>
      <PanelCard id="rollout" title={`データ商品の全件検収 ${r.matrix.length}商品・候補${r.candidateRows.length}件`}
        description={`商品台帳 ${r.asOf}・GA4 ${r.measurement.week ?? "なし"} 時点。状態は正本と検査記録から毎回作る。承認待ち・観測待ち・不適用は完了に数えない。`}>
        <p className="text-sm leading-7">
          基準 (2026-12-21) との差: 追加 {diff.addedProducts.join("、") || "なし"} / 削除 {diff.removedProducts.join("、") || "なし"} / 候補の追加 {diff.addedCandidates.join("、") || "なし"} / 候補の削除 {diff.removedCandidates.join("、") || "なし"}。
          母集団の異常 {r.population.anomalies.length}件。
          {" "}<Link className="underline underline-offset-4" href="/plan/backlog?id=DATA-PACK-ROLLOUT-01">検収の窓口</Link>
          {" ・ "}<code>npm run products:rollout -- --check</code>
        </p>
        <DataTable columns={["工程", ...STATUS_ORDER.map((s) => LABEL[s]), "未完了の商品"]}>
          {r.phases.map((p) => (
            <Row key={p.id}>
              <Cell nowrap>{p.id} {p.name}</Cell>
              {STATUS_ORDER.map((s) => <Cell key={s} nowrap>{p.counts[s]}</Cell>)}
              <Cell>{p.incompleteIds.join("、") || "—"}</Cell>
            </Row>
          ))}
        </DataTable>
      </PanelCard>
      <PanelCard title="商品×工程" description="セルは状態と根拠。根拠を指せない工程は未完了。">
        <DataTable columns={["商品", ...r.phases.map((p) => p.id)]}>
          {r.matrix.map((row) => (
            <Row key={row.articleKey}>
              <Cell nowrap><strong>{row.productId ?? row.articleKey}</strong></Cell>
              {r.phases.map((p) => {
                const c = row.phases[p.id];
                return (
                  <Cell key={p.id}>
                    <StatusBadge tone={TONE[c.status]}>{LABEL[c.status]}</StatusBadge>
                    <div className="text-muted-foreground">{c.basis}</div>
                  </Cell>
                );
              })}
            </Row>
          ))}
        </DataTable>
      </PanelCard>
      <PanelCard title="商品別の実売・採算・次の作業"
        description="実売は商品台帳の note 期間の値 (試作の評価とは別)。必要販売数は工数の仮定 × 時間単価2,000円 (仮定) ÷ (手取り − 対応費)。手取りは価格から決済手数料と note の手数料を引いた額。販売数が欠測の商品は採算を判定しない (0 として扱わない)。I・C・O は GA4 の同じ28日窓で、送客から実売を推定しない。">
        <DataTable columns={["商品", "商品群", "価格", "note閲覧", "note売上", "I 入口表示", "C 内部クリック", "C/I", "B 購入案内", "O note遷移", "O/B", "手取り/件", "販売数 (返金)", "必要販売数", "採算", "優先", "次の作業"]}>
          {r.matrix.map((row) => {
            const m = row.productId ? measure.get(row.productId) : undefined;
            return (
              <Row key={row.articleKey}>
                <Cell nowrap>{row.productId}<div className="text-muted-foreground">{row.name}</div></Cell>
                <Cell nowrap>{row.line ?? "未分類"}</Cell>
                <Cell nowrap>{row.priceYen === null ? "—" : `¥${row.priceYen.toLocaleString()}`}</Cell>
                <Cell nowrap>{num(row.sales.pageViews)}</Cell>
                <Cell nowrap>{row.sales.salesYen === null ? "未計測" : `¥${row.sales.salesYen.toLocaleString()}`}</Cell>
                <Cell nowrap>{num(m?.I ?? null)}</Cell>
                <Cell nowrap>{num(m?.C ?? null)}</Cell>
                <Cell nowrap>{pct(m?.CI ?? null)}</Cell>
                <Cell nowrap>{num(m?.B ?? null)}</Cell>
                <Cell nowrap>{num(m?.O ?? null)}</Cell>
                <Cell nowrap>{pct(m?.OB ?? null)}</Cell>
                <Cell nowrap>{row.profit.netPerSaleYen === null ? "—" : `¥${row.profit.netPerSaleYen.toLocaleString()}`}</Cell>
                <Cell nowrap>{row.profit.units === null ? "欠測" : `${row.profit.units} (${row.profit.refunds ?? 0})`}</Cell>
                <Cell nowrap>{row.breakEven?.units ?? "—"}</Cell>
                <Cell>{row.profit.verdict}</Cell>
                <Cell nowrap>{row.priority ?? "—"}</Cell>
                <Cell>{row.nextAction}</Cell>
              </Row>
            );
          })}
        </DataTable>
      </PanelCard>
      <PanelCard title={`開発候補の採否 ${r.candidateRows.length}件`} description="販売商品とは別に数える。採用でも登録・公開は個別の承認が要る。">
        <DataTable columns={["候補", "形態", "採否", "状態", "理由", "再開条件"]}>
          {r.candidateRows.map((c) => (
            <Row key={c.id}>
              <Cell nowrap><strong>{c.id}</strong><div className="text-muted-foreground">{c.name}</div></Cell>
              <Cell nowrap>{c.form}</Cell>
              <Cell nowrap>{c.verdictLabel ?? "未記録"}</Cell>
              <Cell><StatusBadge tone={TONE[c.status.status]}>{LABEL[c.status.status]}</StatusBadge><div className="text-muted-foreground">{c.status.basis}</div></Cell>
              <Cell>{c.reason ?? "—"}</Cell>
              <Cell>{c.reopen ?? "—"}</Cell>
            </Row>
          ))}
        </DataTable>
      </PanelCard>
      {r.failures.length > 0 ? (
        <PanelCard title={`検収の漏れ ${r.failures.length}件`}>
          <ul className="list-disc pl-5 text-sm">{r.failures.map((f) => <li key={f}>{f}</li>)}</ul>
        </PanelCard>
      ) : null}
    </>
  );
}
