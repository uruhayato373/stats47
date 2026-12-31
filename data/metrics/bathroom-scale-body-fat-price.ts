import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bathroomScaleBodyFatPrice: MetricConfig = {
  "key": "bathroom-scale-body-fat-price",
  "title": "体脂肪計付きヘルスメーターの価格",
  "description": "全国物価統計調査で調べた、タニタの脂肪計付きヘルスメーターの県内の大規模店舗の平均価格。",
  "note": "2002年11月の大規模店舗の価格の平均で、小規模な店舗は含まない。当時の規格・銘柄の値。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000100146",
    "cdCat01": "245",
    "cdCat02": "002",
    "displayName": "全国物価統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000100146"
  },
  "denominator": "none",
  "surveyId": "national-price-statistics-survey",
  "seriesEnd": {
    "lastYear": 2002,
    "reason": "e-Stat のデータベースに、この品目・規格の2002年より後の県別の表が見当たらない（全国物価統計調査は2007年の調査が最後）"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2002,
    "to": 2002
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
