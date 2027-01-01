import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const stockCutFlowerArea: MetricConfig = {
  "key": "stock-cut-flower-area",
  "title": "ストック(切り花)の作付面積",
  "description": "切り花用のストックの作付面積。",
  "note": "値が無い県は、該当が無いか公表されていない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001896096",
    "cdCat02": "001",
    "cdCat03": "002",
    "cdCat04": "008",
    "areaTables": "cut-flowers",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001896096"
  },
  "supplementalSources": [
    {
      "years": [
        1977,
        1980,
        1981,
        1982
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003313722",
        "cdCat01": "100",
        "cdCat02": "110",
        "cdCat03": "180",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003313722"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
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
