import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalPriceRegionalDifferenceIndexPrivateRentalHouseholds: MetricConfig = {
  "key": "national-price-regional-difference-index-private-rental-households",
  "title": "全国物価地域差指数",
  "subtitle": "民営借家の世帯の総合",
  "description": "民営借家の世帯の買い方（支出の割合）を使って計算した、総合の物価水準の地域差指数。",
  "note": "全国平均を100とした指数。品目の価格は同じで、世帯の区分ごとの支出の割合を使うため、全世帯の指数とは順位が変わる。2007年は公式の算式（フィッシャー類似算式）の値。2007年と以前の回では公表の算式が違うため、年をまたいだ比較はできない。",
  "unit": "指数",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003005922",
    "cdTab": "012",
    "cdCat01": "001",
    "cdCat02": "008",
    "displayName": "全国物価統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003005922"
  },
  "supplementalSources": [
    {
      "years": [
        2002
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000100178",
        "cdCat01": "8",
        "cdCat02": "001",
        "displayName": "全国物価統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000100178"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1997
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000100119",
        "cdCat01": "8",
        "cdCat02": "001",
        "displayName": "全国物価統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000100119"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "national-price-statistics-survey",
  "seriesEnd": {
    "lastYear": 2007,
    "reason": "全国物価統計調査は2007年の調査を最後に終わり、小売物価統計調査に統合された"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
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
