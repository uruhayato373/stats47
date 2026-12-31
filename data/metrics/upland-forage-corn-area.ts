import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const uplandForageCornArea: MetricConfig = {
  "key": "upland-forage-corn-area",
  "title": "畑で作る青刈りとうもろこしの面積",
  "description": "牛のえさにする青刈りとうもろこしの作付面積のうち、畑に作付けた面積。",
  "note": "値が無い県は、該当が無いか公表されていない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001883790",
    "cdCat02": "007",
    "areaTables": "forage-crop-area-to-2016",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001883790"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001883854",
        "cdCat02": "007",
        "areaTables": "forage-crop-area-to-2017",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001883854"
      },
      "reason": "主出典の表に無い年を、同じ項目を載せた後の回の累年の表から補う",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat の県ごとの累年の表に、2017年より後の比べられる値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1956,
    "to": 2017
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
