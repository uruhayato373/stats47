import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const landPurchaseAmountByCorporations: MetricConfig = {
  "key": "land-purchase-amount-by-corporations",
  "title": "法人が買った土地の取引額",
  "unit": "億円",
  "category": "construction",
  "description": "県内の土地を会社などの法人が買った取引の1年間の金額。",
  "note": "登記の移転をもとにした買主への調査の集計で、県内のすべての取引額ではない。大きな取引があると年ごとに大きく変わる。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「土地保有移動調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600490",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "法人が買った土地の取引額の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600490",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040434465",
        "table": "取引土地所在地分析_4-6_取引土地所在地（55区分），買主区分（3区分）及び買主所在圏域（5区分）別土地取引金額",
        "valueColumn": "買主区分(3区分),買主所在圏域(5区分)/全国/法人/千円",
        "dataYear": "2007〜2025年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00600490 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric land-purchase-amount-by-corporations --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric land-purchase-amount-by-corporations --src-dir /tmp/stats47-estat-files --write-local --out /tmp/land-purchase-amount-by-corporations.json"
      }
    },
    "displayName": "国土交通省「土地保有移動調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600490"
  },
  "seriesEnd": {
    "lastYear": 2025,
    "reason": "土地保有・動態調査の2025年の回が e-Stat にある最新の回"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "land-ownership-transfer-survey",
  "isActive": false
};
