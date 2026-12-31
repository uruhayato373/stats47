import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const electronicThermometerPrice: MetricConfig = {
  "key": "electronic-thermometer-price",
  "title": "電子体温計の価格",
  "description": "全国物価統計調査で調べた、テルモETC-21Pの都道府県ごとの平均価格。",
  "note": "1992年11月の調査の平均価格。当時の規格・銘柄の値で、今は売られていないものもある。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000100007",
    "cdCat02": "041",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "全国物価統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000100007"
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
