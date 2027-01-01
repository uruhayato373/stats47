import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const corporateGroupCount: MetricConfig = {
  "key": "corporate-group-count",
  "title": "子会社を持つ企業グループの数",
  "description": "子会社を持つ会社と、その子会社を一つにまとめて数えた企業グループの数。",
  "note": "親会社の本社がある都道府県で数える。",
  "unit": "社",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003043096",
    "cdCat01": "000",
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003043096"
  },
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "seriesEnd": {
    "lastYear": 2009,
    "reason": "e-Stat のデータベースに、2009年より後の同じ集計の県別の表が無い"
  },
  "supplementalSources": [
    {
      "years": [2001],
      "source": {
        "kind": "estat",
        "statsDataId": "0000041582",
        "cdCat01": "001",
        "cdCat02": "000",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041582"
      },
      "reason": "主出典の表に無い年を、同じ項目を載せた前の調査の表から補う (全国の合計と一致することを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2001, 2009]
  },
  "yearFormat": "calendar",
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
