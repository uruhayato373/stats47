import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const stockCutFlowerShipment: MetricConfig = {
  "key": "stock-cut-flower-shipment",
  "title": "ストック(切り花)の出荷量",
  "description": "切り花用のストックの出荷量。",
  "note": "値が無い県は、該当が無いか公表されていない。",
  "unit": "千本",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001896096",
    "cdCat02": "001",
    "cdCat03": "003",
    "cdCat04": "008",
    "areaTables": "cut-flowers",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001896096"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 1997,
    "reason": "e-Stat の県ごとの累年の表に、1997年より後の比べられる値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1977,
      1978,
      1979,
      1980,
      1981,
      1982,
      1985,
      1988,
      1990,
      1991,
      1992,
      1993,
      1994,
      1995,
      1997
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
