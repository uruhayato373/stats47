import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hivTestCount: MetricConfig = {
  "key": "hiv-test-count",
  "title": "保健所で行ったHIV検査の件数",
  "description": "保健所がエイズの検査のために採血した件数。",
  "note": "感染の疑いを調べる最初の検査の件数。病院での検査や郵送の検査は含まない。",
  "unit": "件",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065560",
    "cdTab": "960",
    "cdCat01": "110",
    "cdCat02": "150",
    "displayName": "地域保健・健康増進事業報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065560"
  },
  "denominator": "none",
  "surveyId": "regional-health-promotion-report",
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004045101",
        "cdTab": "960",
        "cdCat01": "110",
        "cdCat02": "150",
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004045101"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004027956",
        "cdTab": "960",
        "cdCat01": "110",
        "cdCat02": "150",
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004027956"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2022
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
  "isActive": true
};
