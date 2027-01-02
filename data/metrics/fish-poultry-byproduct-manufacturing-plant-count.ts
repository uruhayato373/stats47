import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fishPoultryByproductManufacturingPlantCount: MetricConfig = {
  "key": "fish-poultry-byproduct-manufacturing-plant-count",
  "title": "魚や鳥のあらを加工する施設の数",
  "unit": "施設",
  "category": "agriculture",
  "description": "魚介類や鳥類のあらなどから、飼料や肥料、油脂を作る施設の数。",
  "note": "施設のある県で数える。年度末の数。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「食肉検査等情報還元調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450192",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "魚や鳥のあらを加工する施設の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450192",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040513222",
        "table": "8_第８表 化製場及び魚介類鳥類等製造貯蔵施設",
        "valueColumn": "魚介類鳥類等製造貯蔵施設/製造施設",
        "dataYear": "2002〜2025年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450192.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric fish-poultry-byproduct-manufacturing-plant-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric fish-poultry-byproduct-manufacturing-plant-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/fish-poultry-byproduct-manufacturing-plant-count.json"
      }
    },
    "displayName": "厚生労働省「食肉検査等情報還元調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450192"
  },
  "seriesEnd": {
    "lastYear": 2025,
    "reason": "この調査の統計表は、2025年度の回が e-Stat にある最新の回である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025]
  },
  "yearFormat": "fiscal",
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
  "surveyId": "meat-inspection-survey",
  "isActive": false
};
