import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const inPrefectureHouseholdForestArea: MetricConfig = {
  "key": "in-prefecture-household-forest-area",
  "title": "県内にある、世帯が持つ山林の面積",
  "unit": "m²",
  "category": "agriculture",
  "description": "県内にある山林のうち、世帯が所有しているものの面積。",
  "note": "土地のある都道府県で数え、県外に住む世帯が持つ土地も含む。標本調査にもとづく推計値。会社などの法人や国・自治体が持つ山林は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「世帯土地統計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600475",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "県内にある、世帯が持つ山林の面積の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600475",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000040349078",
        "table": "３．土地の所有規模に関する事項_39-2_土地の所在地(55区分)・所有土地の所在地(2区分)，所有面積階級(10区分)別山林の所有世帯数，所有面積及び1世帯当たり平均所有面積",
        "valueColumn": "総計/山林の所有面積(m2)/Total/TenureSize(m2)ofMountain-forest",
        "dataYear": "2018〜2023年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00600475.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric in-prefecture-household-forest-area --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric in-prefecture-household-forest-area --src-dir /tmp/stats47-estat-files --write-local --out /tmp/in-prefecture-household-forest-area.json"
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
    "colorScheme": "interpolateGreens",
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
