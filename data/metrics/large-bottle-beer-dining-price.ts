import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const largeBottleBeerDiningPrice: MetricConfig = {
  "key": "large-bottle-beer-dining-price",
  "title": "外食のビール（大瓶）の価格",
  "description": "全国物価統計調査で調べた、飲食店で出すビール大瓶1本の都道府県ごとの平均価格。",
  "note": "1992年11月の調査の平均価格で、当時の値段。調査した飲食店を抽出した標本調査。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000100048",
    "cdCat01": "014",
    "cdCat03": "001",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "全国物価統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000100048"
  },
  "denominator": "none",
  "surveyId": "national-price-statistics-survey",
  "seriesEnd": {
    "lastYear": 1992,
    "reason": "e-Stat のデータベースに、この品目の1992年より後の県別の表が見当たらない（全国物価統計調査は2007年の調査が最後）"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1992,
    "to": 1992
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
