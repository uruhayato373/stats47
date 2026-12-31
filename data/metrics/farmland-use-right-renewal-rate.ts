import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmlandUseRightRenewalRate: MetricConfig = {
  "key": "farmland-use-right-renewal-rate",
  "title": "貸し借りの期間が終わった農地を貸し直した割合",
  "description": "利用権の賃借権が終了した農地の面積のうち、同じ相手か別の相手に利用権を設定し直した面積の割合。",
  "note": "再設定する予定のもの、農地中間管理事業で貸し付けたものは分子に含まない。実績のない県は値を載せていない。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003386451",
    "cdTab": "110",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "110",
        "120"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "areaRemap": "single-prefecture-region",
    "displayName": "農地の権利移動・借賃等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003386451"
  },
  "denominator": "none",
  "surveyId": "farmland-transfer-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2016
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
