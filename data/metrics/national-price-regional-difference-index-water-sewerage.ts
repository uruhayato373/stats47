import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalPriceRegionalDifferenceIndexWaterSewerage: MetricConfig = {
  "key": "national-price-regional-difference-index-water-sewerage",
  "title": "全国物価地域差指数",
  "subtitle": "上下水道料",
  "description": "全国物価統計調査の地域差指数のうち、上下水道料の物価水準。",
  "note": "全国平均を100とした指数。2007年の公式の算式（フィッシャー類似算式）の値。2007年と以前の回では公表の算式が違うため、年をまたいだ比較はできない。",
  "unit": "指数",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003005926",
    "cdTab": "012",
    "cdCat01": "028",
    "displayName": "全国物価統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003005926"
  },
  "supplementalSources": [
    {
      "years": [
        2002
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000100182",
        "cdCat01": "029",
        "displayName": "全国物価統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000100182"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1997
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000100121",
        "cdCat01": "029",
        "displayName": "全国物価統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000100121"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1992
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000100003",
        "cdCat02": "029",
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
  "denominator": "none",
  "surveyId": "national-price-statistics-survey",
  "seriesEnd": {
    "lastYear": 2007,
    "reason": "全国物価統計調査は2007年の調査を最後に終わり、小売物価統計調査に統合された"
  },
  "entities": ["prefecture", "city"],
  "years": {
    "years": [
      1992,
      1997,
      2002,
      2007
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
