import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const other2007ClassManufacturingEstablishments300PlusEmployees: MetricConfig = {
  "key": "other-2007-class-manufacturing-establishments-300-plus-employees",
  "title": "その他の製造業の事業所数",
  "subtitle": "2007年までの旧分類・従業者300人以上",
  "description": "工業統計調査で、旧分類の産業中分類「その他の製造業」の事業所のうち、従業者が300人以上の事業所の数。",
  "note": "2008年の日本標準産業分類の改定より前の区分による値で、2008年からの産業中分類とはそのまま比べられない。従業者4人以上の事業所の値。",
  "unit": "事業所",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003014158",
    "cdCat01": "010020000",
    "cdCat02": "32",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003014158"
  },
  "surveyId": "industrial-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
