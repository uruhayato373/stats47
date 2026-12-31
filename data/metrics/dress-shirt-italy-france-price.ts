import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dressShirtItalyFrancePrice: MetricConfig = {
  "key": "dress-shirt-italy-france-price",
  "title": "イタリア・フランス製ワイシャツの価格",
  "description": "全国物価統計調査で調べた、イタリア製またはフランス製の綿100%のワイシャツの都道府県ごとの平均価格。",
  "note": "1997年の地域差指数の算出に使った平均価格。当時の規格・銘柄で、今は売られていないものもある。1県で集めた価格の数が少なく、順位は振れやすい。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000100125",
    "cdCat03": "356",
    "cdCat04": "001",
    "displayName": "全国物価統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000100125"
  },
  "denominator": "none",
  "surveyId": "national-price-statistics-survey",
  "seriesEnd": {
    "lastYear": 1997,
    "reason": "e-Stat のデータベースに、この品目・規格の1997年より後の県別の表が見当たらない（全国物価統計調査は2007年の調査が最後）"
  },
  "entities": ["prefecture", "city"],
  "years": {
    "from": 1997,
    "to": 1997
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
