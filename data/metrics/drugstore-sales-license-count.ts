import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const drugstoreSalesLicenseCount: MetricConfig = {
  "key": "drugstore-sales-license-count",
  "title": "店舗販売業の許可を受けた店の数",
  "description": "ドラッグストアなど、市販の薬を売る店舗販売業の許可を受けた店の数。",
  "note": "年度末の数。処方せんの薬を扱う薬局の許可だけの店は含まない。",
  "unit": "店",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066887",
    "cdTab": "1460",
    "cdCat01": "110",
    "cdCat02": "180",
    "displayName": "衛生行政報告例",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066887"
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
        "statsDataId": "0004048047",
        "cdTab": "1460",
        "cdCat01": "110",
        "cdCat02": "180",
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048047"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004026872",
        "cdTab": "1460",
        "cdCat01": "110",
        "cdCat02": "180",
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004026872"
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
