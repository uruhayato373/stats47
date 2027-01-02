import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmlandLongTermUseRightLeaseShare: MetricConfig = {
  "key": "farmland-long-term-use-right-lease-share",
  "title": "10年以上の期間で貸し借りした農地の割合",
  "description": "農業経営基盤強化促進法による賃借権を設定した農地の面積のうち、存続期間が10年以上のものの割合。",
  "note": "面積の割合。使用貸借は含まない。実績のない県は値を載せていない。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003386450",
    "cdTab": "110",
    "cdCat02": "210",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "150",
        "160",
        "170",
        "180",
        "190",
        "200"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "areaRemap": "single-prefecture-region",
    "displayName": "農地の権利移動・借賃等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003386450"
  },
  "denominator": "none",
  "surveyId": "farmland-transfer-survey",
  "seriesEnd": {
    "lastYear": 2023,
    "reason": "e-Stat にある県別の値は、表計算ファイルも含めて2023年が最後"
  },
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [2010, 2011, 2012, 2013, 2017, 2018, 2019, 2020, 2021, 2022, 2023],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "農林水産省「農地の権利移動・借賃等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500609",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "from": 2010,
    "to": 2023
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
