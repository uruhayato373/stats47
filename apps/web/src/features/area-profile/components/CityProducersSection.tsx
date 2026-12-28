import { ChartPanel } from "@stats47/components";
import { getReferenceDataSource } from "@stats47/data-configs/data-source";
import { cityProducersLead, type CityProducersSnapshot } from "@stats47/ranking";

import { ChartFooter } from "@/components/charts/ChartFooter";
import { PanelGrid } from "@/components/layout";
import { SectionHeader } from "@/components/section";
import { ValueTable } from "@/components/surface";

interface Props {
  producers: CityProducersSnapshot;
  cityShortName: string;
  prefName: string;
}

/** 政府統計の総合窓口 (e-Stat) */
const ESTAT_URL = getReferenceDataSource("ssds").url;

const integer = (value: number) => value.toLocaleString("ja-JP", { maximumFractionDigits: 0 });
const percent = (part: number, whole: number) =>
  `${((part / whole) * 100).toLocaleString("ja-JP", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

/**
 * 市区町村ページの「農業と漁業の担い手」 (REGION-PROFILE-ROLLOUT-01)。
 * 値は `app/city-producers/<市区町村>.json` だけから出す。経営体が無い産業の行は出さない。
 */
export function CityProducersSection({ producers, cityShortName, prefName }: Props) {
  const rows = [
    { key: "farming", label: "農業", row: producers.farming },
    { key: "fishing", label: "海の漁業", row: producers.fishing },
  ].flatMap(({ key, label, row }) => (row ? [{ key, label, row }] : []));
  if (rows.length === 0) return null;
  return (
    <PanelGrid as="section" aria-labelledby="city-producers">
      <SectionHeader
        title={<span id="city-producers">{cityShortName}の農業と漁業の担い手</span>}
        description={cityProducersLead(producers, cityShortName, prefName)}
      />
      <ChartPanel
        title="経営体の数"
        description="個人の農家・漁家と、会社や組合などの団体の合計"
        action={
          <ChartFooter
            placement="header"
            source="農林業センサス・漁業センサス"
            sourceLink={ESTAT_URL}
            annotation={[
              "経営体は、一定の規模以上で農業を営む農家や会社、または過去1年に海で漁をして販売した世帯や会社です。働く人の数ではありません。",
              "川や湖の漁業と養殖は含みません。",
            ]}
          />
        }
      >
        <ValueTable
          ariaLabel={`${cityShortName}の農業と漁業の経営体`}
          scrollRegion
          columns={[
            { key: "kind", header: "産業", rowHeader: true },
            { key: "total", header: "経営体" },
            { key: "individual", header: "うち個人" },
            { key: "share", header: `${prefName}に占める割合` },
          ]}
          rows={rows.map(({ key, label, row }) => ({
            key,
            cells: [
              `${label}（${row.yearCode}年）`,
              integer(row.total),
              percent(row.individual, row.total),
              percent(row.total, row.prefectureTotal),
            ],
          }))}
        />
      </ChartPanel>
    </PanelGrid>
  );
}
