import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const largeBuildingCount: MetricConfig = {
  "key": "large-building-count",
  "title": "大きなビル(特定建築物)の数",
  "description": "店や事務所などに使う延べ床面積3千平方メートル以上(学校は8千平方メートル以上)の建物の数。",
  "note": "年度末の数。空気や水の管理を義務づけられた建物で、病院・工場・共同住宅は含まない。",
  "unit": "棟",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066827",
    "cdCat01": "100",
    "cdCat02": "110",
    "displayName": "衛生行政報告例",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066827"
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
        "statsDataId": "0004048172",
        "cdCat01": "100",
        "cdCat02": "110",
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048172"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004026997",
        "cdCat01": "100",
        "cdCat02": "110",
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004026997"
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
