import Link from "next/link";

import { Cell, DataTable, PanelCard, Row, StatusBadge } from "@/components/admin-ui";
import { Stack } from "@/components/layout-primitives";
import { ErrorNote, PageHeading } from "@/components/ops/primitives";
import { PRODUCT_LEDGER_PATH, PRODUCT_STRATEGY_PATH, type ProductLineSummary, readDataSales, readProductLedger, resolveCandidate } from "@/lib/server/product-ledger";
import { hasError } from "@/lib/server/state-io";

import { NoteRolloutPanel } from "./note-rollout-panel";
import { RolloutPanel } from "./rollout-panel";

export const dynamic = "force-dynamic";
export const metadata = { title: "商品の台帳 — stats47 admin" };

const STANCE: Record<ProductLineSummary["stance"], { label: string; tone: "info" | "good" | "neutral" | "bad" }> = {
  "price-test": { label: "価格の実験中", tone: "info" },
  keep: { label: "続ける", tone: "good" },
  hold: { label: "保留", tone: "neutral" },
  stop: { label: "止める", tone: "bad" },
};

const FORM = { included: "同梱", bundle: "横断パック", standalone: "単品" };

const yen = (value: number | null) => (value === null ? "未計測" : `¥${value.toLocaleString()}`);

function priceRange(line: ProductLineSummary) {
  if (line.priceMinYen === null) return "—";
  return line.priceMinYen === line.priceMaxYen ? yen(line.priceMinYen) : `${yen(line.priceMinYen)}〜${yen(line.priceMaxYen)}`;
}

/** 商品の台帳 (型 B: 一覧)。商品群ごとの判断と実績、決めた日と理由の節、次の論点を並べる。決定の経緯は持たない (戦略の文書と台帳を上書きする)。読み取り専用 */
export default function ProductLedgerPage() {
  const { ledger, strategy } = readProductLedger();
  const source = `${PRODUCT_LEDGER_PATH} + ${PRODUCT_STRATEGY_PATH}`;
  if (!ledger || !strategy) {
    return (
      <>
        <PageHeading title="商品の台帳" source={source} />
        <ErrorNote error="台帳がまだありません。node .claude/scripts/products/build-product-ledger.mjs で作ります。" />
      </>
    );
  }
  const { development, policy, products } = readDataSales(ledger);
  const candidates = strategy.developmentCandidates ?? [];
  const reasons = new Map(strategy.lines.map((line) => [line.id, line]));
  const due = ledger.experiments.filter((experiment) => experiment.due);

  return (
    <>
      <PageHeading title="商品の台帳" source={source}>
        <p className="max-w-4xl text-sm text-muted-foreground">
          どの商品をどんな用途で案内し、販売を続けるか。{ledger.asOf} 時点。note の閲覧と売上は {ledger.notePeriod ? `${ledger.notePeriod.start}〜${ledger.notePeriod.end}` : "記録なし"}、KDP の売上は販売台帳の累計 (手取り)。
          閲覧を測れない販売面は未計測と書く。他の販売者の出品と価格は{" "}
          <Link href="/product/competitors" className="font-medium underline-offset-4 hover:underline">
            競合の観測
          </Link>
          {" "}で見る。
        </p>
      </PageHeading>
      <Stack>
        <p className="text-sm">
          <Link href="#note-rollout" className="underline underline-offset-4">note配信計画</Link>
          {" ・ "}<Link href="#data-sales" className="underline underline-offset-4">販売中のデータ商品</Link>
          {" ・ "}<Link href="#development" className="underline underline-offset-4">商品開発の候補と判断</Link>
          {" ・ "}<Link href="#rollout" className="underline underline-offset-4">全件検収 (商品×工程)</Link>
        </p>
        {due.length > 0 ? <StatusBadge tone="warn">判定の期日が来た価格実験 {due.map((experiment) => experiment.id).join("・")}</StatusBadge> : null}
        {ledger.unassigned.length > 0 ? (
          <>
            <StatusBadge tone="bad">商品群に入らない商品 {ledger.unassigned.length} 件 (価格では割り当てない。要確認)</StatusBadge>
            <ul className="list-disc pl-5 text-sm">
              {ledger.unassigned.map((key) => <li key={key}>{key}: {ledger.unassignedReasons?.[key] ?? "理由の記録なし"}</li>)}
            </ul>
          </>
        ) : null}
        <DataTable columns={["商品群", "構え", "本数", "価格", "閲覧", "売上", "次の見直し"]}>
          {ledger.lines.map((line) => (
            <Row key={line.id}>
              <Cell nowrap>{line.name}</Cell>
              <Cell nowrap>
                <StatusBadge tone={STANCE[line.stance].tone}>{STANCE[line.stance].label}</StatusBadge>
              </Cell>
              <Cell nowrap>{line.products}</Cell>
              <Cell nowrap>{priceRange(line)}</Cell>
              <Cell nowrap>{line.pageViews ?? "未計測"}</Cell>
              <Cell nowrap>{yen(line.salesYen)}</Cell>
              <Cell nowrap muted>
                {line.nextReviewOn}
              </Cell>
            </Row>
          ))}
        </DataTable>
        <PanelCard id="data-sales" title="データ商品の販売手順" description="どの資料を作れると伝え、何を確かめて次の商品に広げるか。">
          {hasError(policy) ? <ErrorNote error={policy.error} /> : (
            <DataTable columns={policy.header}>
              {policy.rows.map(([step, action, check]) => (
                <Row key={step}><Cell nowrap>{step}</Cell><Cell>{action}</Cell><Cell>{check}</Cell></Row>
              ))}
            </DataTable>
          )}
          <p className="text-sm leading-7">
            <Link className="underline underline-offset-4" href="/plan/reviews/analyses?f=2026-12-21-data-pack-sales.md">商品別の設計と原稿案</Link>
            {" ・ "}<Link className="underline underline-offset-4" href="/plan/backlog?id=DATA-PACK-SALES-PLAN-01">担当と次の作業</Link>
            {" ・ "}<Link className="underline underline-offset-4" href="/strategy/pilots">実験と判定条件</Link>
          </p>
        </PanelCard>
        {hasError(products) ? <ErrorNote error="販売中のデータ商品と作成例を照合できません。" /> : (
          <PanelCard title={`販売中のデータ商品 ${products.length}件`}
            description={`用途と作成例の記録がそろう商品は${products.filter((p) => p.use && p.exampleCount).length}件です。作成例の数は台帳の照合結果です。添付の内容や販売件数は別途確認します。`}>
            <DataTable columns={["商品", "用途の例", "作成例", "note閲覧", "note売上"]}>
              {products.map((p) => (
                <Row key={p.key}>
                  <Cell>{p.name}</Cell>
                  <Cell>{p.use || "要確認"}</Cell>
                  <Cell nowrap>{p.exampleCount === null ? <StatusBadge tone="warn">要照合</StatusBadge> : `${p.exampleCount}件`}</Cell>
                  <Cell nowrap>{p.pageViews ?? "未計測"}</Cell>
                  <Cell nowrap>{yen(p.salesYen)}</Cell>
                </Row>
              ))}
            </DataTable>
          </PanelCard>
        )}
        <PanelCard id="development" title={`商品開発の候補 ${candidates.length}件`}
          description="どんな資料を作れるようにするか。企画段階のため、販売本数や売上には含みません。">
          <p className="text-sm leading-7">
            <Link href="/plan/backlog?id=DATA-PACK-DEVELOPMENT-01" className="underline underline-offset-4">Excelの試作と検証</Link>
            {" ・ "}<Link href="/plan/backlog?id=DATA-PACK-CLASSIFY-01" className="underline underline-offset-4">新商品を登録する前の分類改修</Link>
          </p>
          {hasError(products) ? <ErrorNote error="企画と販売中の商品の照合ができません。" /> : candidates.length === 0 ? (
            <p>検討中の企画はありません。</p>
          ) : (
            <DataTable columns={["形態", "企画と対象者", "作れる資料", "参考にする商品", "試作で確認すること"]}>
              {candidates.map((candidate) => {
                const { names, issues } = resolveCandidate(candidate, products);
                return (
                  <Row key={candidate.id}>
                    <Cell nowrap><StatusBadge tone="neutral">{FORM[candidate.form]}</StatusBadge></Cell>
                    <Cell><strong>{candidate.name}</strong><div className="text-muted-foreground">{candidate.audience}</div></Cell>
                    <Cell>{candidate.output}</Cell>
                    <Cell>
                      {names.join("、") || (candidate.sources.length ? "—" : "自分のデータを使用")}
                      {issues.map((issue) => <StatusBadge key={issue} tone="warn">{issue}</StatusBadge>)}
                    </Cell>
                    <Cell>{candidate.check}</Cell>
                  </Row>
                );
              })}
            </DataTable>
          )}
        </PanelCard>
        <NoteRolloutPanel />
        <RolloutPanel />
        <PanelCard title="新しい統計を商品にするか">
          {hasError(development) ? <ErrorNote error={development.error} /> : (
            <DataTable columns={development.header}>
              {development.rows.map(([step, question, action]) => (
                <Row key={step}><Cell nowrap>{step}</Cell><Cell>{question}</Cell><Cell>{action}</Cell></Row>
              ))}
            </DataTable>
          )}
        </PanelCard>
        <DataTable columns={["商品群", "読者", "HARM", "支払う理由", "価格の考え方", "需要の証拠", "決めた日"]}>
          {ledger.lines.map((line) => {
            const reason = reasons.get(line.id);
            return (
              <Row key={line.id}>
                <Cell nowrap>{line.name}</Cell>
                <Cell>{reason?.audience ?? "—"}</Cell>
                <Cell>{reason?.harm ?? "—"}</Cell>
                <Cell>{reason?.payReason ?? "—"}</Cell>
                <Cell>{reason?.priceRule ?? "—"}</Cell>
                <Cell>{reason?.demandEvidence ?? "—"}</Cell>
                <Cell nowrap muted>
                  {reason?.basis ? `${reason.basis.decidedOn} (${reason.basis.sections.join("・")})` : "—"}
                </Cell>
              </Row>
            );
          })}
        </DataTable>
        <PanelCard title="次に議論する論点">
          <DataTable columns={["論点", "問い", "必要な材料"]}>
            {strategy.agenda.map((item) => (
              <Row key={item.topic}>
                <Cell nowrap>{item.topic}</Cell>
                <Cell>{item.question}</Cell>
                <Cell muted>{item.evidenceNeeded}</Cell>
              </Row>
            ))}
          </DataTable>
        </PanelCard>
      </Stack>
    </>
  );
}
