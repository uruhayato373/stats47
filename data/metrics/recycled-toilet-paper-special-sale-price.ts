import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const recycledToiletPaperSpecialSalePrice: MetricConfig = {
  "key": "recycled-toilet-paper-special-sale-price",
  "title": "再生紙トイレットペーパーの特売価格",
  "description": "全国物価統計調査で調べた、再生紙トイレットペーパー（12ロール）の特売の平均価格。",
  "note": "調査市町村の小売店舗を抽出して調べた2007年11月の特売価格の平均で、ふだんの価格とは別に集計したもの。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003006552",
    "cdCat01": "001",
    "cdCat02": "016",
    "cdCat03": "003",
    "displayName": "全国物価統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003006552"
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
