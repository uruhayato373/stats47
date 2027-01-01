import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const lacticAcidDrinkPrice: MetricConfig = {
  "key": "lactic-acid-drink-price",
  "title": "乳酸菌飲料の価格",
  "description": "全国物価地域差指数の算出に使った、指定銘柄の乳酸菌飲料の都道府県ごとの平均価格。",
  "note": "指数の算出用に集計した2007年の平均価格（算術平均）。店舗の平均価格の表では円単位に丸めると県の差がほとんど出ないため、小数まである値を使う。銘柄は調査で指定した1つ（e-Stat の表の区分は「指定商標」）で、銘柄名は表に載っていない。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003005935",
    "cdTab": "017",
    "cdCat01": "118",
    "displayName": "全国物価統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003005935"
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
