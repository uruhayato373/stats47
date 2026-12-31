import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const organicHighlandBanana1kgPrice: MetricConfig = {
  "key": "organic-highland-banana-1kg-price",
  "title": "高地栽培・有機栽培のバナナの価格",
  "description": "全国物価統計調査で調べた、高地栽培または無農薬・有機栽培のバナナ1kgの県内の店舗の平均価格。",
  "note": "調査市町村の小売店舗を抽出して調べた2007年11月の価格の平均。県庁所在市だけの値ではない。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003006535",
    "cdTab": "001",
    "cdCat01": "068",
    "displayName": "全国物価統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003006535"
  },
  "denominator": "none",
  "surveyId": "national-price-statistics-survey",
  "seriesEnd": {
    "lastYear": 2007,
    "reason": "全国物価統計調査は2007年の調査を最後に終わり、小売物価統計調査に統合された"
  },
  "entities": ["prefecture", "city"],
  "years": {
    "from": 2007,
    "to": 2007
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
