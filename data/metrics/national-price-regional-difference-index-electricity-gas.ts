import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalPriceRegionalDifferenceIndexElectricityGas: MetricConfig = {
  "key": "national-price-regional-difference-index-electricity-gas",
  "title": "全国物価地域差指数",
  "subtitle": "電気・ガス代",
  "description": "全国物価統計調査の地域差指数のうち、電気代とガス代を合わせた物価水準。",
  "note": "全国平均を100とした指数。2002年と1997年は前回（平成9年）の算式による公表表の値。",
  "unit": "指数",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000100182",
    "cdCat01": "025",
    "displayName": "全国物価統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000100182"
  },
  "denominator": "none",
  "surveyId": "national-price-statistics-survey",
  "supplementalSources": [
    {
      "years": [
        1997
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000100121",
        "cdCat01": "025",
        "displayName": "全国物価統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000100121"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1992
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000100003",
        "cdCat02": "025",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "全国物価統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000100003"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "seriesEnd": {
    "lastYear": 2002,
    "reason": "2007年の調査ではこの区分が表章されていない（全国物価統計調査は2007年の調査が最後）"
  },
  "entities": ["prefecture", "city"],
  "years": {
    "years": [
      1992,
      1997,
      2002
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
