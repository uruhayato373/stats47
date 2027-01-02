import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalGovernmentOfficeBuildingFloorArea: MetricConfig = {
  "key": "national-government-office-building-floor-area",
  "title": "国の庁舎など事務所の延べ床面積",
  "unit": "万m²",
  "category": "construction",
  "description": "県内にある、国が持つ庁舎などの事務所の延べ床面積。",
  "note": "国が持つ住宅以外の建物の延べ床面積の総量。2015年から集計の範囲が変わり、それより前の年とは比べられない。各年3月31日現在。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「建築物ストック統計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600940",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "国の庁舎など事務所の延べ床面積の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600940",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031757155",
        "table": "公共の非住宅建築物－国",
        "valueColumn": "事務所",
        "dataYear": "2015〜2017年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00600940 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric national-government-office-building-floor-area --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric national-government-office-building-floor-area --src-dir /tmp/stats47-estat-files --write-local --out /tmp/national-government-office-building-floor-area.json"
      }
    },
    "displayName": "国土交通省「建築物ストック統計」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600940"
  },
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "この統計の県別の表は2017年3月末が最新"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2017
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "building-stock-statistics",
  "isActive": false
};
