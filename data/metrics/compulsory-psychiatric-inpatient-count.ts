import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const compulsoryPsychiatricInpatientCount: MetricConfig = {
  "key": "compulsory-psychiatric-inpatient-count",
  "title": "措置入院の患者数",
  "description": "本人や周りの人を傷つけるおそれがあるとして、知事などの権限で入院している患者の数。",
  "note": "年度末の数。政令指定都市の分を含む。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066795",
    "cdTab": "0460",
    "cdCat01": "100",
    "displayName": "衛生行政報告例",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066795"
  },
  "denominator": "none",
  "surveyId": "health-admin-report",
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048136",
        "cdTab": "0460",
        "cdCat01": "100",
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048136"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004026961",
        "cdTab": "0460",
        "cdCat01": "100",
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004026961"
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
