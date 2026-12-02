import { LinkCard } from "@/components/admin-ui";
import { KpiHeadline } from "@/components/home/kpi-headline";
import { KpiTree } from "@/components/home/kpi-tree";
import { Grid, Section } from "@/components/layout-primitives";
import { PageHeading } from "@/components/ops/primitives";
import { datasetDir } from "../../../config/datasets.mjs";

export const dynamic = "force-dynamic";

const SECTIONS = [
  {
    href: "/product/status",
    title: "販売状態",
  },
  {
    href: "/content",
    title: "コンテンツ運用",
  },
  {
    href: "/sns",
    title: "SNS",
  },
  {
    href: "/buzz-map",
    title: "バズ地図",
  },
  {
    href: "/ops/image-library",
    title: "画像ライブラリ",
  },
  {
    href: "/research",
    title: "調査カタログ",
  },
  {
    href: "/strategy",
    title: "方針",
  },
  {
    href: "/revenue",
    title: "売上",
  },
  {
    href: "/affiliate",
    title: "アフィリエイト",
  },
  {
    href: "/dashboard",
    title: "プロジェクト現況",
  },
  {
    href: "/quality",
    title: "品質",
  },
  {
    href: "/ops",
    title: "CI・台帳",
  },
  {
    href: "/todo",
    title: "TODO",
  },
] as const;

/** トップ (型 A: 概況)。KGI (週次収益) → 重点 KPI → KPI ツリー → 各画面への入口の順。 */
export default function HomePage() {
  return (
    <>
      <PageHeading
        title="管理コンソール"
        source={`${datasetDir("business.measurement-cycle")}/latest.json`}
        accessLabel="ローカル専用 (127.0.0.1)・完全読み取り専用"
      />

      <KpiHeadline />

      <KpiTree />

      <Section title="画面一覧">
        <Grid min="md">
          {SECTIONS.map((section) => (
            <LinkCard key={section.href} href={section.href} title={section.title} />
          ))}
        </Grid>
      </Section>
    </>
  );
}
