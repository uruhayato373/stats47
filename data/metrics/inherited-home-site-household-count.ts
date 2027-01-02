import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const inheritedHomeSiteHouseholdCount: MetricConfig = {
  "key": "inherited-home-site-household-count",
  "title": "相続や贈与で自宅の敷地を得た世帯の数",
  "unit": "世帯",
  "category": "landweather",
  "description": "住んでいる家の敷地を所有する世帯のうち、相続か贈与でその敷地を手に入れた世帯の数。",
  "note": "世帯が住んでいる都道府県で数える。標本調査にもとづく推計値。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「世帯土地統計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600475",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "相続や贈与で自宅の敷地を得た世帯の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600475",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000040349103",
        "table": "４．宅地など取得状況に関する事項_63_世帯の所在地(55区分)，取得方法(6区分)別現住居の敷地の所有世帯数",
        "valueColumn": "取得方法(6区分)/相続・贈与で取得/MethodofAcquisition(6Groups)/Acquiredbyinheritanceorgrant",
        "dataYear": "2018〜2023年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00600475.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric inherited-home-site-household-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric inherited-home-site-household-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/inherited-home-site-household-count.json"
      }
    },
    "displayName": "国土交通省「世帯土地統計」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600475"
  },
  "seriesEnd": {
    "lastYear": 2023,
    "reason": "この調査の最も新しい回が2023年である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2018, 2023]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "household-land-statistics",
  "isActive": false
};
