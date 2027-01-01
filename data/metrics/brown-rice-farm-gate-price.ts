import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const brownRiceFarmGatePrice: MetricConfig = {
  "key": "brown-rice-farm-gate-price",
  "title": "うるち玄米の農家の販売価格",
  "description": "農家がうるち玄米を売って受け取った60kg当たりの価格の年平均。",
  "note": "60kg当たり（1等程度）。農業物価統計調査が調べた販売価格で、店頭の小売価格ではない。",
  "unit": "円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003225080",
    "cdTab": "120",
    "cdCat01": "220",
    "displayName": "農業物価統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003225080"
  },
  "supplementalSources": [
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003225291",
        "cdTab": "120",
        "cdCat01": "220",
        "displayName": "農業物価統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003225291"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "agricultural-price-statistics",
  "seriesEnd": {
    "lastYear": 2006,
    "reason": "e-Stat のデータベースにある都道府県別の農産物販売価格の表は2006年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2006
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
