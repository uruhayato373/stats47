import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const womensSlipPrice: MetricConfig = {
  "key": "womens-slip-price",
  "title": "婦人スリップの価格",
  "description": "全国物価統計調査で調べた、トリンプのナイロントリコットのスリップの都道府県ごとの平均価格。",
  "note": "1992年11月の調査の平均価格。当時の規格・銘柄の値で、今は売られていないものもある。1県で集めた価格の数が少なく、順位は振れやすい。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000100006",
    "cdCat02": "164",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "全国物価統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000100006"
  },
  "denominator": "none",
  "surveyId": "national-price-statistics-survey",
  "seriesEnd": {
    "lastYear": 1992,
    "reason": "e-Stat のデータベースに、この品目・規格の1992年より後の県別の表が見当たらない（全国物価統計調査は2007年の調査が最後）"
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
