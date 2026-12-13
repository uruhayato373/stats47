import { hrefFor } from "@stats47/data-configs/content/href";
import { formatUnitForDisplay } from "@stats47/data-configs/unit";
import { prefectureInsideLabel, type CityDatabookSnapshot } from "@stats47/ranking";

import Link from "@/components/atoms/SiteLink";
import { PanelGrid } from "@/components/layout";
import { SectionHeader } from "@/components/section";
import { ValueTable } from "@/components/surface";

import { navSurfaceProps } from "@/lib/analytics/events";

import { stripPrefectureName } from "../utils";

interface Props {
  databook: CityDatabookSnapshot;
  cityShortName: string;
  prefName: string;
}

/** 表の列にする見出しの指標の数 (スマホで横に流れすぎない数)。 */
const NEIGHBOR_COLUMN_LIMIT = 4;

function formatValue(value: number | undefined): string {
  return value === undefined ? "—" : value.toLocaleString("ja-JP", { maximumFractionDigits: 2 });
}

/**
 * 人口が近い県内の市区町村と、見出しの指標を並べる表 (MUNI-CITY-PAGE-SNIPPET-01 ③)。
 * 行と値はデータブックの neighbors (生成時に決まる) だけを使う。neighbors の無い古いデータブックでは出さない。
 */
export function CityNeighborsSection({ databook, cityShortName, prefName }: Props) {
  const neighbors = databook.neighbors ?? [];
  if (neighbors.length === 0) return null;
  const columns = databook.headlineKeys.slice(0, NEIGHBOR_COLUMN_LIMIT).flatMap((key) => {
    const metric = databook.metrics[key];
    return metric ? [metric] : [];
  });
  const inside = prefectureInsideLabel(prefName);

  const rows = [
    {
      key: databook.areaCode,
      name: <strong>{cityShortName}</strong>,
      values: Object.fromEntries(columns.map((metric) => [metric.rankingKey, metric.value])),
    },
    ...neighbors.map((neighbor) => ({
      key: neighbor.areaCode,
      name: (
        <Link
          href={hrefFor("city", { areaCode: databook.prefectureCode, cityCode: neighbor.areaCode })}
          data-nav-label={`city:${neighbor.areaCode}`}
        >
          {stripPrefectureName(neighbor.areaName, prefName)}
        </Link>
      ),
      values: neighbor.values,
    })),
  ];

  return (
    <PanelGrid as="section" aria-labelledby="city-neighbors">
      <SectionHeader
        title={<span id="city-neighbors">{`人口が近い${inside}の市区町村`}</span>}
        description={`${cityShortName}と人口が近い順。市区町村名から各ページへ移れます`}
      />
      <div className="overflow-x-auto border border-border" {...navSurfaceProps("city_neighbors")}>
        <ValueTable
          scrollRegion
          ariaLabel={`人口が近い${inside}の市区町村`}
          columns={[
            { key: "name", header: "市区町村", rowHeader: true, align: "left", className: "min-w-28" },
            ...columns.map((metric) => ({
              key: metric.rankingKey,
              header: (
                <>
                  {metric.label}
                  <small className="block font-normal">{`${formatUnitForDisplay(metric.unit)}・${metric.yearName}`}</small>
                </>
              ),
            })),
          ]}
          rows={rows.map((row) => ({
            key: row.key,
            cells: [row.name, ...columns.map((metric) => formatValue(row.values[metric.rankingKey]))],
          }))}
        />
      </div>
    </PanelGrid>
  );
}
