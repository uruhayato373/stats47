import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryDistrictLocalEventMeetingShare: MetricConfig = {
  "key": "fishery-district-local-event-meeting-share",
  "title": "祭りやイベントを話し合った漁業地区の割合",
  "description": "漁業地区の会合・集会を開いた地区のうち、祭り・イベントなどの地区の行事を議題にした地区の割合。",
  "note": "海に面した39都道府県が対象。漁業地区（漁協などを単位とした地区）ごとの回答を県で合計した。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002145457",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1008"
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0002145457"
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
