import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const type1PartTimeFarmHouseholdCount: MetricConfig = {
  "key": "type-1-part-time-farm-household-count",
  "title": "農業が主の兼業農家の数",
  "description": "販売農家のうち、兼業農家で農業の所得が兼業の所得より多い第1種兼業農家の数。",
  "note": "販売農家は、経営耕地が30a以上か農産物の販売金額が年50万円以上の農家。",
  "unit": "戸",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003168851",
    "cdCat01": "006",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003168851"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061421",
        "cdCat01": "006",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061421"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003278856",
        "cdCat01": "150",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003278856"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "areaRemap": "single-prefecture-region"
    }
  ],
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "2020年調査で販売農家を単位にしたこの集計は無くなり、世帯の集計は個人経営体を単位にする形に変わった"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2005,
      2010,
      2015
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
