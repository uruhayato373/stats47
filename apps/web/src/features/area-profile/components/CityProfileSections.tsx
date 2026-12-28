import { ChartPanel } from "@stats47/components";
import { getReferenceDataSource } from "@stats47/data-configs/data-source";
import { cityIndustryLead, cityPopulationLead, type CityProfileSnapshot } from "@stats47/ranking";

import Link from "@/components/atoms/SiteLink";
import { ChartFooter } from "@/components/charts/ChartFooter";
import { PanelGrid } from "@/components/layout";
import { SectionHeader } from "@/components/section";
import { HorizontalDivergingBarChartClient } from "@/components/stat-charts/components/charts/HorizontalDivergingBarChart";
import { ValueTable } from "@/components/surface";

import { navSurfaceProps } from "@/lib/analytics/events";
import { municipalityMetricHref } from "@/lib/municipality-scope-href";

import { CityPopulationOutlookChart } from "./CityPopulationOutlookChart";

interface Props {
  profile: CityProfileSnapshot;
  cityShortName: string;
  /** 見ている市区町村の県 (5 桁)。指標の行き先を県内の比較にする */
  prefectureCode: string;
}

/** 全国との差の図に出す産業の数 (差の大きい順)。全産業は横の表で読める。 */
const GAP_CHART_LIMIT = 10;
/** 図の 1 行の高さと、目盛りの分 (px) */
const GAP_ROW_HEIGHT = 30;
const GAP_AXIS_HEIGHT = 40;

/** 値を取った統計表 (社会・人口統計体系) の公式ページ */
const SSDS_URL = getReferenceDataSource("ssds").url;

const integer = (value: number) => value.toLocaleString("ja-JP", { maximumFractionDigits: 0 });
const oneDecimal = (value: number) => value.toLocaleString("ja-JP", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/**
 * 市区町村ページの「人口のこれまでとこれから」「どんな仕事が集まるか」 (REGION-PROFILE-ROLLOUT-01)。
 * 頭の文と図・表は profile.json の値だけから作る。値の無い節は出さない。
 */
export function CityProfileSections({ profile, cityShortName, prefectureCode }: Props) {
  const { population, industry } = profile;
  return (
    <>
      {population && (
        <PanelGrid as="section" aria-labelledby="city-population-outlook">
          <SectionHeader
            title={<span id="city-population-outlook">{cityShortName}の人口のこれまでとこれから</span>}
            description={cityPopulationLead(population, cityShortName)}
          />
          <ChartPanel
            title="人口の推移と将来推計"
            description="実線は国勢調査、破線は将来推計"
            action={
              <ChartFooter
                placement="header"
                source="国勢調査・日本の地域別将来推計人口（令和5年推計）"
                sourceLink={SSDS_URL}
                annotation={[
                  `将来推計は${population.projectionYearCode}年に公表されたもので、2020年の国勢調査をもとに、それまでの出生・死亡・移動の傾向から計算されています。`,
                  "過去の人口は、現在の市区町村の区域に合わせた値です。",
                ]}
                rankingLinks={[
                  { label: "2050年の将来推計人口", url: municipalityMetricHref("projected-population-2050-city", prefectureCode) },
                ]}
              />
            }
          >
            <CityPopulationOutlookChart
              points={[...population.actual, ...population.projected]}
              lastActualYear={population.actual.at(-1)!.year}
            />
          </ChartPanel>
        </PanelGrid>
      )}

      {industry && (
        <PanelGrid as="section" aria-labelledby="city-industry">
          <SectionHeader
            title={<span id="city-industry">{cityShortName}にはどんな仕事が集まるか</span>}
            description={cityIndustryLead(industry, cityShortName)}
          />
          <PanelGrid className="lg:grid-cols-2">
            <ChartPanel title="全国より割合が高い産業・低い産業" description="従業者の割合の、全国との差（ポイント）">
              <HorizontalDivergingBarChartClient
                data={[...industry.industries]
                  .map((row) => ({ label: row.name, value: row.sharePercent - row.nationalSharePercent }))
                  .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
                  .slice(0, GAP_CHART_LIMIT)}
                baseline={0}
                unit="ポイント"
                height={GAP_CHART_LIMIT * GAP_ROW_HEIGHT + GAP_AXIS_HEIGHT}
              />
            </ChartPanel>
            <ChartPanel
              title="産業ごとの従業者"
              description={`${industry.yearCode}年・民営事業所`}
              action={
                <ChartFooter
                  placement="header"
                  source="経済センサス-活動調査"
                  sourceLink={SSDS_URL}
                  annotation={[
                    "働く場所（事業所の所在地）で数えています。市外から通う人を含み、市外へ通う住民は含みません。",
                    "民営の事業所だけを数えています。役所や公立の学校・病院などで働く人と、個人経営の農林漁業は含みません。",
                    "全国の割合は、全国の市区町村の合計から計算しています。割合の高さは、生産性や成長性の高さを表すものではありません。",
                  ]}
                />
              }
            >
              <div {...navSurfaceProps("area_databook")}>
                <ValueTable
                  fold={{ head: 8, tail: 0 }}
                  ariaLabel={`${cityShortName}の産業ごとの従業者`}
                  scrollRegion
                  columns={[
                    { key: "industry", header: "産業", rowHeader: true },
                    { key: "employees", header: "従業者（人）" },
                    { key: "share", header: "割合（%）" },
                    { key: "national", header: "全国（%）" },
                  ]}
                  rows={industry.industries.map((row) => ({
                    key: row.industryCode,
                    cells: [
                      <Link key="name" href={municipalityMetricHref(row.rankingKey, prefectureCode)} data-nav-label={row.rankingKey}>
                        {row.name}
                      </Link>,
                      integer(row.employees),
                      oneDecimal(row.sharePercent),
                      oneDecimal(row.nationalSharePercent),
                    ],
                  }))}
                />
              </div>
            </ChartPanel>
          </PanelGrid>
        </PanelGrid>
      )}
    </>
  );
}
