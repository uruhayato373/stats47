import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const gasolinePremiumPrice: MetricConfig = {
  "key": "gasoline-premium-price",
  "title": "プレミアムガソリンの価格",
  "description": "全国物価統計調査で調べた、プレミアムガソリン1Lの県内の小規模店舗の平均価格。",
  "note": "2002年11月の小規模店舗の価格の平均で、大規模店舗は含まない。当時の規格・銘柄の値。1県で集めた価格の数が少なく、順位は振れやすい。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000100162",
    "cdCat01": "253",
    "cdCat02": "002",
    "displayName": "全国物価統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000100162"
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
