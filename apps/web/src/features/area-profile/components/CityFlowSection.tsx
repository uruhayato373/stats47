import { ChartPanel } from "@stats47/components";
import { hrefFor } from "@stats47/data-configs/content/href";
import { getReferenceDataSource } from "@stats47/data-configs/data-source";
import {
  cityFlowLead,
  cityFlowPartnerLabel,
  TOKYO_WARDS_AGGREGATE_CODE,
  type CityFlowDirection,
  type CityFlowPartner,
  type CityFlowSection as FlowSection,
  type CityFlowSnapshot,
} from "@stats47/ranking";

import Link from "@/components/atoms/SiteLink";
import { ChartFooter } from "@/components/charts/ChartFooter";
import type { HubNode } from "@/components/charts/HubSankey";
import { PanelGrid } from "@/components/layout";
import { SectionHeader } from "@/components/section";
import { ValueTable } from "@/components/surface";

import { navSurfaceProps } from "@/lib/analytics/events";

import { CityFlowSankey } from "./CityFlowSankey";


interface Props {
  flow: CityFlowSnapshot;
  cityShortName: string;
  prefectureCode: string;
}

/** 流れ図に出す相手の数 (残りは「その他」にまとめる)。表は配信値の全件を出す */
const SANKEY_PARTNERS = 6;

/** 政府統計の総合窓口 (e-Stat) */
const ESTAT_URL = getReferenceDataSource("ssds").url;

const formatPeople = (value: number) => value.toLocaleString("ja-JP", { maximumFractionDigits: 0 });

/**
 * 市区町村ページの「どことの行き来が多いか」 (REGION-PROFILE-ROLLOUT-01)。
 * 頭の文・流れ図・表は `app/city-flow/<市区町村>.json` の値だけから作る。
 */
export function CityFlowSection({ flow, cityShortName, prefectureCode }: Props) {
  const { commute, migration } = flow;
  if (!commute && !migration) return null;
  return (
    <PanelGrid as="section" aria-labelledby="city-flow">
      <SectionHeader
        title={<span id="city-flow">{cityShortName}はどことの行き来が多いか</span>}
        description={cityFlowLead(flow, cityShortName, prefectureCode)}
      />
      {commute && (
        <FlowPanels
          section={commute}
          cityShortName={cityShortName}
          prefectureCode={prefectureCode}
          title="通勤の流れ"
          tableTitle="通勤の相手先"
          inflowLabel="通勤元"
          outflowLabel="通勤先"
          source="国勢調査"
          annotation={[
            "ふだん住んでいる場所と働く場所の組み合わせで数えた、15歳以上の働く人の数です。通学は含みません。",
            "2020年10月の調査で、新型コロナウイルスの感染が広がっていた時期にあたります。",
            "働く場所が分からない人は含みません。東京23区の外の市区町村では、23区を1つにまとめています。",
          ]}
        />
      )}
      {migration && (
        <FlowPanels
          section={migration}
          cityShortName={cityShortName}
          prefectureCode={prefectureCode}
          title="引っ越しの流れ"
          tableTitle="引っ越しの相手先"
          inflowLabel="転入元"
          outflowLabel="転出先"
          source="住民基本台帳人口移動報告"
          annotation={[
            "1年間に市区町村の境を越えて住所を移した人の数です。外国人を含み、国外との出入りは含みません。",
            "人数の少ない相手は、もとの統計で「その他」にまとめられています。",
          ]}
        />
      )}
    </PanelGrid>
  );
}

interface FlowPanelsProps {
  section: FlowSection;
  cityShortName: string;
  prefectureCode: string;
  title: string;
  tableTitle: string;
  inflowLabel: string;
  outflowLabel: string;
  source: string;
  annotation: string[];
}

function FlowPanels({ section, cityShortName, prefectureCode, title, tableTitle, inflowLabel, outflowLabel, source, annotation }: FlowPanelsProps) {
  const { inflow, outflow, yearCode } = section;
  const toNodes = (direction: CityFlowDirection): HubNode[] => {
    const head = direction.partners
      .slice(0, SANKEY_PARTNERS)
      .map((partner) => ({ name: cityFlowPartnerLabel(partner, prefectureCode), value: partner.value }));
    const rest = direction.total - head.reduce((sum, node) => sum + node.value, 0);
    return rest > 0 ? [...head, { name: "その他", value: rest }] : head;
  };
  const partnerCells = (partner: CityFlowPartner | undefined) => {
    if (!partner) return ["", ""];
    const label = cityFlowPartnerLabel(partner, prefectureCode);
    return [
      partner.areaCode === TOKYO_WARDS_AGGREGATE_CODE ? (
        label
      ) : (
        <Link
          key="name"
          href={hrefFor("city", { areaCode: partner.prefectureCode, cityCode: partner.areaCode })}
          data-nav-label={`city:${partner.areaCode}`}
        >
          {label}
        </Link>
      ),
      formatPeople(partner.value),
    ];
  };

  return (
    <PanelGrid className="lg:grid-cols-2">
      <ChartPanel title={title} description={`${yearCode}年・左から${cityShortName}へ、${cityShortName}から右へ（人）`}>
        <CityFlowSankey
          title={`${cityShortName}の${title}（${yearCode}年）`}
          subtitle={`左: ${inflowLabel} / 右: ${outflowLabel}`}
          cityShortName={cityShortName}
          net={inflow.total - outflow.total}
          leftNodes={toNodes(inflow)}
          rightNodes={toNodes(outflow)}
        />
      </ChartPanel>
      <ChartPanel
        title={tableTitle}
        description={`${yearCode}年・人数の多い順`}
        action={<ChartFooter placement="header" source={source} sourceLink={ESTAT_URL} annotation={annotation} />}
      >
        <div {...navSurfaceProps("area_databook")}>
          <ValueTable
            fold={{ head: 8, tail: 0 }}
            ariaLabel={`${cityShortName}の${tableTitle}`}
            columns={[
              { key: "in", header: inflowLabel, rowHeader: true },
              { key: "inValue", header: "人" },
              { key: "out", header: outflowLabel },
              { key: "outValue", header: "人" },
            ]}
            rows={Array.from({ length: Math.max(inflow.partners.length, outflow.partners.length) }, (_, index) => ({
              key: String(index),
              cells: [...partnerCells(inflow.partners[index]), ...partnerCells(outflow.partners[index])],
            }))}
          />
        </div>
      </ChartPanel>
    </PanelGrid>
  );
}
