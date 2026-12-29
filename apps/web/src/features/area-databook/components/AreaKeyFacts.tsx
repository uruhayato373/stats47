import { hrefFor } from "@stats47/data-configs/content/href";

import { PanelGrid } from "@/components/layout";
import { SectionHeader, SectionIndexLink } from "@/components/section";

import { getAreaDatabook } from "../server/get-area-databook";

import { RankedKpiGrid } from "./RankedKpiGrid";

/** 県のトップに出す基本の数字。表示名はデータブックのテンプレートのものを使う */
const KEY_FACTS = [
  "total-population",
  "population-density-per-km2-total-area",
  "total-area-excluding-northern-territories-and-takeshima",
  "future-population-change-rate-2050",
  "per-capita-prefectural-income-h27",
  "active-job-opening-ratio",
  "average-temperature",
  "annual-sunshine-duration",
];

/** 県の基本データ 8 件 (値と全国順位)。続きはデータブックのページで見る */
export async function AreaKeyFacts({ areaCode, areaName }: { areaCode: string; areaName: string }) {
  const { template, databook } = await getAreaDatabook(areaCode);
  if (!databook) return null;
  const refs = template.sections.flatMap((section) =>
    section.blocks.flatMap((block) => (block.blockType === "ranked-kpi-grid" ? block.metrics : [])),
  );
  const metrics = KEY_FACTS.flatMap((key) => refs.find((ref) => ref.rankingKey === key) ?? []);
  return (
    <PanelGrid as="section">
      <SectionHeader
        title={`${areaName}の基本データ`}
        action={
          <SectionIndexLink href={hrefFor("area-databook", { areaCode })} label={`${areaName}のデータブックへ`}>
            データブックを見る
          </SectionIndexLink>
        }
        className="mb-0"
      />
      <RankedKpiGrid metrics={metrics} databook={databook} />
    </PanelGrid>
  );
}
