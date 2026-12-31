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
