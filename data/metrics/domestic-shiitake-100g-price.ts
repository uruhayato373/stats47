import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const domesticShiitake100gPrice: MetricConfig = {
  "key": "domestic-shiitake-100g-price",
  "title": "国産生しいたけの価格",
  "description": "全国物価統計調査で調べた、国産の生しいたけ100gの県内の店舗の平均価格。",
  "note": "調査市町村の小売店舗を抽出して調べた2007年11月の価格の平均。県庁所在市だけの値ではない。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003006535",
    "cdTab": "001",
    "cdCat01": "056",
    "displayName": "全国物価統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003006535"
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
        "statsDataId": "0000100125",
        "cdCat03": "101",
        "cdCat04": "001",
        "displayName": "全国物価統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000100125"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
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
      2007
    ]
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
