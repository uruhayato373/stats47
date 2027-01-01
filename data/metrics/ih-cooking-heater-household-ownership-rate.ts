import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ihCookingHeaterHouseholdOwnershipRate: MetricConfig = {
  "key": "ih-cooking-heater-household-ownership-rate",
  "title": "IHクッキングヒーターの普及率",
  "subtitle": "二人以上の世帯",
  "description": "全国消費実態調査で、二人以上の世帯のうちIHクッキングヒーターを持っている世帯の割合。",
  "note": "二人以上の世帯の値で、一人暮らしは含まない。調査した年の秋に調べた標本調査。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003108733",
    "cdTab": "002",
    "cdCat02": "07001",
    "cdCat03": "00300",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003108733"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003108769",
    "cdCat01": "00300",
    "cdCat03": "07001",
    "cdTab": "002",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003108769"
  },
  "denominator": "none",
  "surveyId": "national-household-survey",
  "supplementalSources": [
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003015920",
        "cdCat01": "T030",
        "cdCat02": "07001",
        "cdCat03": "002",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003015920"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "2019年以降の全国家計構造調査は主要耐久消費財の所有状況を調べていない"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2009,
      2014
    ]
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
