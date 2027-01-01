import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const carOwnershipRateAllHouseholds: MetricConfig = {
  "key": "car-ownership-rate-all-households",
  "title": "一人暮らしも含めた車を持つ世帯の割合",
  "description": "全国消費実態調査で、単身を含むすべての世帯のうち自動車を持っている世帯の割合。",
  "note": "2009年と2014年の秋に調べた標本調査。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003108720",
    "cdTab": "002",
    "cdCat01": "00460",
    "cdCat03": "07005",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003108720"
  },
  "supplementalSources": [
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003015913",
        "cdCat03": "002",
        "cdCat01": "T051",
        "cdCat02": "07005",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003015913"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "national-household-survey",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "2019年以降の全国家計構造調査は主要耐久消費財の所有状況を調べていない"
  },
  "entities": [
    "prefecture"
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
