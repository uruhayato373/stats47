import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const corporateMedicalWelfareBuildingCount: MetricConfig = {
  "key": "corporate-medical-welfare-building-count",
  "title": "法人が所有する医療・福祉施設の建物の数",
  "unit": "棟",
  "category": "socialsecurity",
  "description": "医療法人や社会福祉法人などの法人が所有する建物のうち、主に病院や福祉施設として使っているものの数。",
  "note": "建物のある都道府県で数える。工場の敷地にある建物は含まない。標本調査にもとづく推計値。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「法人土地・建物基本調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600470",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "法人が所有する医療・福祉施設の建物の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600470",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031862599",
        "table": "統計表_53_建物所在地（55区分），主な利用現況（12区分）・利用現況（17区分）別所有する工場敷地以外の建物数",
        "valueColumn": "主な利用現況/建物数/医療施設・/福祉施設/1)",
        "dataYear": "2018年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00600470.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric corporate-medical-welfare-building-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric corporate-medical-welfare-building-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/corporate-medical-welfare-building-count.json"
      }
    },
    "displayName": "国土交通省「法人土地・建物基本調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600470"
  },
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "2023年の回の e-Stat のファイルに使い方別の建物の数が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2018,
    "to": 2018
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "corporate-land-building-survey",
  "isActive": false
};
