import Link from "next/link";

import { Cell, DataTable, Row } from "@/components/admin-ui";
import { Section } from "@/components/layout-primitives";
import { ErrorNote, PageHeading } from "@/components/ops/primitives";
import { dataAssets } from "@/lib/server/data-assets";
import { hasError } from "@/lib/server/state-io";

export const dynamic = "force-dynamic";
export const metadata = { title: "データ資産の全体像 — stats47 admin" };

const SOURCE = "data/ の台帳 (指標・候補・調査・GIS・テーマ・分析記録) + ページ台帳 data/content/pages";
const LINK = "font-medium underline-offset-4 hover:underline";

/** 持っている資産と、公開しているページを別々に数える (事業戦略 §4.10)。読めない台帳は 0 ではなく「未確認」と出す */
export default function DataAssetsPage() {
  const data = dataAssets();
  if (hasError(data)) {
    return (
      <>
        <PageHeading title="データ資産の全体像" source={SOURCE} />
        <ErrorNote error={data.error} />
      </>
    );
  }
  const publishedTotal = data.pages.reduce((sum, row) => sum + row.published, 0);
  return (
    <>
      <PageHeading title="データ資産の全体像" source={SOURCE} />
      <Section title="持っている資産">
        <DataTable columns={["資産", "件数", "内訳", "正本"]}>
          {data.assets.map((asset) => (
            <Row key={asset.label}>
              <Cell nowrap>
                {asset.href ? (
                  <Link href={asset.href} className={LINK}>
                    {asset.label}
                  </Link>
                ) : (
                  asset.label
                )}
              </Cell>
              <Cell nowrap>{asset.count === null ? "未確認" : asset.count.toLocaleString()}</Cell>
              <Cell muted>{asset.note}</Cell>
              <Cell nowrap muted>{asset.source}</Cell>
            </Row>
          ))}
        </DataTable>
      </Section>
      <Section title={`公開しているページ (合計 ${publishedTotal.toLocaleString()})`}>
        <p className="text-sm text-muted-foreground">
          ページ台帳の種別ごとの件数。台帳は npm run content:sync が作るので、定義を足した直後は同期するまで増えない。
        </p>
        <DataTable columns={["種別", "公開", "未公開", "台帳の行"]}>
          {data.pages.map((row) => (
            <Row key={row.kind}>
              <Cell nowrap>{row.label}</Cell>
              <Cell nowrap>{row.published.toLocaleString()}</Cell>
              <Cell nowrap muted>{(row.total - row.published).toLocaleString()}</Cell>
              <Cell nowrap muted>{row.total.toLocaleString()}</Cell>
            </Row>
          ))}
        </DataTable>
      </Section>
    </>
  );
}
