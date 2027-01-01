import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const largeNewDwellingShare: MetricConfig = {
  "key": "large-new-dwelling-share",
  "title": "床面積100㎡を超える新築住宅の割合",
  "description": "着工した新設住宅の戸数のうち、床面積が101㎡以上のものが占める割合。",
  "note": "建築基準法の建築工事届をもとに数えた着工ベースの値。建物がある都道府県で数える。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003114542",
    "cdTab": "19",
    "cdCat01": "11",
    "cdCat02": "11",
    "cdCat04": "11",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "24",
        "25",
        "26",
        "27",
        "28",
        "29",
        "30",
        "31",
        "32",
        "33",
        "34",
        "35"
      ],
      "denominatorCodes": [
        "11"
      ]
    },
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003114542"
  },
  "denominator": "none",
  "surveyId": "housing-starts-statistics",
  "entities": ["prefecture"],
  "years": {"years": [2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2020, 2021, 2022, 2023, 2024]},
  "yearExclusions": [
    {
      "years": [2019],
      "kind": "value-error",
      "reason": "e-Stat の表 0003114542 は2019年だけ25県の行がずれていて、同じ年の別の表 (0003114521) の県の値と合わない"
    }
  ],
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
