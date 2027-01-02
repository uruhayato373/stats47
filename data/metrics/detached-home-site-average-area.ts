import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const detachedHomeSiteAverageArea: MetricConfig = {
  "key": "detached-home-site-average-area",
  "title": "一戸建て住宅の敷地の1世帯当たり面積",
  "denominator": { "kind": "household", "per": 1 },
  "unit": "m²",
  "category": "landweather",
  "description": "住んでいる一戸建て住宅の敷地を所有する世帯の、1世帯当たりの敷地の面積。",
  "note": "世帯が住んでいる都道府県で平均した値。標本調査にもとづく推計値。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「世帯土地統計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600475",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "一戸建て住宅の敷地の1世帯当たり面積の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600475",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000040349054",
        "table": "３．土地の所有規模に関する事項_24_世帯の所在地(55区分)，所有面積階級(10区分)別現住居の敷地の所有世帯数，所有面積及び1世帯当たり平均所有面積(一戸建住宅敷地，共同住宅敷地－特掲)",
        "valueColumn": "総計/(再掲)一戸建住宅敷地/Total/(Re-classified)SiteofDetachedHouse/総計/1世帯当たり平均所有面積(m2)/Total/AverageTenureSizeperHousehold(m2)",
        "dataYear": "2018〜2023年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00600475.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric detached-home-site-average-area --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric detached-home-site-average-area --src-dir /tmp/stats47-estat-files --write-local --out /tmp/detached-home-site-average-area.json"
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
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "household-land-statistics",
  "isActive": false
};
