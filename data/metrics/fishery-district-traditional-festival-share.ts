import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryDistrictTraditionalFestivalShare: MetricConfig = {
  "key": "fishery-district-traditional-festival-share",
  "title": "漁の祭りや伝統芸能を守る活動がある漁業地区の割合",
  "description": "漁業協同組合が関わって、水産にまつわる伝統的な祭り・文化・芸能を保存している漁業地区の割合。",
  "note": "海に面した39都道府県が対象。漁業地区（漁協などを単位とした地区）ごとの回答を県で合計した。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002145459",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1007"
      ],
      "denominatorCodes": [
        "1001"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name",
      "coverage": "coastal"
    },
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002145459"
  },
  "denominator": "none",
  "surveyId": "fishery-census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2023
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
