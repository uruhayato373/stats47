import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const companiesWithOverseasBranches: MetricConfig = {
  "key": "companies-with-overseas-branches",
  "title": "海外に支所・支店がある企業の数",
  "description": "海外に1か所以上の支所・支社・支店を持つ企業の数。",
  "note": "本社の所在地の都道府県で数える。海外の子会社は含まない。",
  "unit": "社",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003111200",
    "cdTab": "174",
    "cdCat01": "000",
    "cdCat03": "000",
    "cdCat04": "010",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "002",
        "003",
        "004",
        "005",
        "006",
        "007",
        "008",
        "009"
      ]
    },
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003111200"
  },
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い (この項目を公表した経済センサス‐基礎調査の表)"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2014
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "社/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
