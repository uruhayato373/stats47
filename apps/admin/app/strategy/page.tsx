import { Cell, DataTable, LinkCard, Row, StatusBadge, TrendChart } from "@/components/admin-ui";
import { Grid, Section } from "@/components/layout-primitives";
import { ErrorNote, PageHeading } from "@/components/ops/primitives";
import { MONTHLY_AD_REVENUE_TARGET_YEN } from "@/lib/required-pv";
import { experimentCounts, requiredPv, revenueModel } from "@/lib/server/strategy-hub";
import { GATE_TABLE_DOC } from "@/lib/server/strategy-gates";
import { strategyLaneBoard } from "@/lib/server/strategy-lanes";

export const dynamic = "force-dynamic";
export const metadata = { title: "方針 — stats47 admin" };

/** 要る PV は今の PV と 1〜2 桁違うので、軸の目盛りが切れないよう万 PV で描く */
const PV_PER_MAN = 10_000;
const manPv = (pv: number) => Math.round((pv / PV_PER_MAN) * 10) / 10;
const count = new Intl.NumberFormat("ja-JP");

const EXPERIMENT_STATUS: [string, string][] = [
  ["running", "実行中"],
  ["measuring", "計測中"],
  ["paused", "保留"],
  ["proposed", "提案中"],
];

/** 文書の閲覧 URL (/docs/<パス>。拡張子なし) */
const docUrl = (rel: string) => `/docs/${rel.replace(/^docs\//, "").replace(/\.md$/, "")}`;

/**
 * /strategy — 方針 (戦略の入口)。何で稼ぎ、どこに力を入れ、何を試しているかを 1 枚で見る。
 * 正本は戦略の文書 (収益モデル・理由)・領域と構えの台帳・実験の台帳・KPI ツリーで、ここは読むだけ。
 * 明細はそれぞれの画面 (領域と構え・実験と pilot・経営状況) に置く。
 */
export default function StrategyPolicyPage() {
  const model = revenueModel();
  const pv = requiredPv();
  const lanes = strategyLaneBoard();
  const attacking = lanes.lanes.filter((l) => l.stance === "攻める");
  const experiments = experimentCounts();

  return (
    <>
      <PageHeading title="方針" source={`${GATE_TABLE_DOC} + 領域と構え・実験・KPI の台帳`}>
        <p className="max-w-4xl text-sm text-muted-foreground">何で稼ぎ、どこに力を入れ、何を試しているかを 1 枚で見る。</p>
      </PageHeading>

      <Section title="収益モデル" note="戦略の文書の「収益モデル」の節の表をそのまま出す。直すときは文書を直す。">
        {model ? (
          <DataTable columns={model.header}>
            {model.rows.map((r) => (
              <Row key={r[0]}>
                {r.map((c, i) => (
                  <Cell key={i}>{c}</Cell>
                ))}
              </Row>
            ))}
          </DataTable>
        ) : (
          <ErrorNote error={`${GATE_TABLE_DOC} に「収益モデル」の節の表が無い`} />
        )}
      </Section>

      {pv ? (
        <TrendChart
          title={`AdSense で月 ¥${count.format(MONTHLY_AD_REVENUE_TARGET_YEN)} に要る PV`}
          description={`28 日の GA4 Japan PV (万)。KPI の ${pv.week} の値から計算`}
          data={pv.bars.map((b) => ({ label: b.label, pv: manPv(b.pv) }))}
          xKey="label"
          series={[{ key: "pv", label: "28 日の PV (万)" }]}
          kind="bar"
          valueFormat="decimal"
          footer={
            <p className="m-0">
              1,000 PV あたり ¥{pv.adYield} のとき、28 日に {count.format(pv.requiredPv)} PV が要る (今の {pv.multiple} 倍)。
              {pv.target ? ` 目標は ${pv.target.dueWeek} の ${count.format(pv.target.value)} PV。` : null}
            </p>
          }
        />
      ) : null}

      <Section title="力を入れる領域" count={attacking.length} note="構えが「攻める」の領域。全体は領域と構えで見る。">
        <DataTable columns={["領域", "今の狙い"]}>
          {attacking.map((l) => (
            <Row key={l.name}>
              <Cell nowrap>
                {l.name}
                {l.isFocus ? (
                  <span className="ml-1.5">
                    <StatusBadge tone="info">今月の重点</StatusBadge>
                  </span>
                ) : null}
              </Cell>
              <Cell>{l.aim}</Cell>
            </Row>
          ))}
        </DataTable>
      </Section>

      <Grid min="sm">
        <LinkCard
          href="/strategy/pilots"
          title="実験と pilot"
          value={EXPERIMENT_STATUS.filter(([k]) => experiments[k]).map(([k, label]) => `${label} ${experiments[k]}`).join("・") || "なし"}
          sub="試している施策と判定日"
        />
        <LinkCard href="/product/ledger#development" title="商品開発" value="次の商品候補" sub="同梱・横断パック・単品の選び方" />
        <LinkCard href="/product/ledger#data-sales" title="データ販売" value="商品の台帳" sub="販売手順・用途・作成例と実売" />
        <LinkCard href="/strategy/lanes" title="領域と構え" value={`攻める ${attacking.length} / ${lanes.lanes.length}`} sub="どの領域に力を入れるか" />
        <LinkCard href="/strategy/status" title="経営状況" value="KPI と判断ゲート" sub="今の数字" />
        <LinkCard href={docUrl(GATE_TABLE_DOC)} title="戦略の文書" value="理由" sub="何をなぜ選んだか" />
        <LinkCard href="/strategy/policy" title="共通方針" value="HARM" sub="3 プロジェクト共通の判断の問い" />
      </Grid>
    </>
  );
}
