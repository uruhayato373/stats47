import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmlandConversionTransferArea: MetricConfig = {
  "key": "farmland-conversion-transfer-area",
  "title": "売買や貸し借りを伴う農地転用の面積",
  "description": "所有権の移転や賃借などを伴って転用(農地法第5条)された農地の面積。",
  "note": "許可・届出・協議の合計。実績のない県は値を載せていない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003386402",
    "cdTab": "110",
    "cdCat01": "120",
    "cdCat02": "100",
    "axisSum": {
      "axis": "cat03",
      "codes": [
        "110",
        "170",
        "180"
      ]
    },
    "areaRemap": "single-prefecture-region",
    "displayName": "農地の権利移動・借賃等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003386402"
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
