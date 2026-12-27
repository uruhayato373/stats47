import { ChartPanel } from "@stats47/components";
import { getReferenceDataSource } from "@stats47/data-configs/data-source";
import { cityAccessLead, type CityAccessFacility, type CityAccessSnapshot, type CityAccessZone } from "@stats47/ranking";

import { ChartFooter } from "@/components/charts/ChartFooter";
import { PanelGrid } from "@/components/layout";
import { SectionHeader } from "@/components/section";
import { ValueTable } from "@/components/surface";

interface Props {
  access: CityAccessSnapshot;
  cityShortName: string;
}

const SOURCE = getReferenceDataSource("ksj");

const FACILITY_LABELS: Record<CityAccessFacility, string> = {
  station: "鉄道の駅",
  highSchool: "高校",
  hospital: "200床以上の病院",
  shinkansen: "新幹線の駅（ミニ新幹線を除く）",
  airport: "定期便のある空港",
  capital: "都道府県庁",
};
const ZONE_LABELS: Record<CityAccessZone, string> = {
  flood: "洪水浸水想定区域（想定最大規模）",
  embankment: "大規模盛土造成地",
};

const oneDecimal = (value: number) => value.toLocaleString("ja-JP", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/**
 * 市区町村ページの「施設までの距離と土地の条件」。
 * 値は `app/city-access/<市区町村>.json` だけから出す。無い施設・区域の行は出さない。
 */
export function CityAccessSection({ access, cityShortName }: Props) {
  const { distances, zones } = access;
  if (distances.length === 0) return null;
  return (
    <PanelGrid as="section" aria-labelledby="city-access">
      <SectionHeader
        title={<span id="city-access">{cityShortName}の駅・病院・空港までの距離</span>}
        description={cityAccessLead(distances, cityShortName)}
      />
      <ChartPanel
        title="いちばん近い施設までの距離"
        description="住んでいる人の平均。市外の施設も含む"
        action={
          <ChartFooter
            placement="header"
            source={SOURCE.label}
            sourceLink={SOURCE.url}
            annotation={[
              "500m四方の区画の中心から施設までの直線距離を、2020年の人口で平均しました。道のりや所要時間ではありません。海を挟んだ施設も直線で測っています。",
              "施設の時点は、駅が2025年度、高校が2023年度、病院が2020年、空港が2021年度です。",
              "ミニ新幹線は、在来線の線路を走る山形・秋田新幹線の区間です。この区間だけにある駅は、新幹線の駅に数えていません。",
              "病院は診療科や夜間・救急の対応を区別していません。",
            ]}
          />
        }
      >
        <ValueTable
          ariaLabel={`${cityShortName}からいちばん近い施設までの距離`}
          scrollRegion
          columns={[
            { key: "facility", header: "施設", rowHeader: true },
            { key: "mean", header: "平均の距離" },
            { key: "national", header: "全国の平均" },
            { key: "nearest", header: "最も多くの人に近い施設" },
          ]}
          rows={distances.map(({ facility, meanKm, nationalMeanKm, nearest }) => ({
            key: facility,
            cells: [
              FACILITY_LABELS[facility],
              `${oneDecimal(meanKm)}km`,
              `${oneDecimal(nationalMeanKm)}km`,
              nearest ? `${nearest.name}${facility === "shinkansen" ? "駅" : ""}` : "―",
            ],
          }))}
        />
      </ChartPanel>
      {zones.length > 0 && (
        <ChartPanel
          title="区域の中に住む人の割合"
          description="2020年の人口に占める割合"
          action={
            <ChartFooter
              placement="header"
              source={SOURCE.label}
              sourceLink={SOURCE.url}
              annotation={[
                "洪水浸水想定区域は、起こりうる最大規模の雨を想定した区域です。区域図が作られた川だけが対象なので、割合が低くても、また0%でも、洪水が起きないことを示しません。",
                "大規模盛土造成地は、谷や斜面を大きく埋めた造成地です。区域の中にあることは、危険と判定されたことを意味しません。",
                "区域に中心が入る区画の人口を数えた推計です。自宅の場所は、市区町村のハザードマップで確かめてください。",
              ]}
            />
          }
        >
          <ValueTable
            ariaLabel={`${cityShortName}で区域の中に住む人の割合`}
            scrollRegion
            columns={[
              { key: "zone", header: "区域", rowHeader: true },
              { key: "share", header: "割合" },
              { key: "national", header: "全国" },
            ]}
            rows={zones.map(({ zone, pct, nationalPct }) => ({
              key: zone,
              cells: [ZONE_LABELS[zone], `${oneDecimal(pct)}%`, `${oneDecimal(nationalPct)}%`],
            }))}
          />
        </ChartPanel>
      )}
    </PanelGrid>
  );
}
