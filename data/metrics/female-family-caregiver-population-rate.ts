import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const femaleFamilyCaregiverPopulationRate: MetricConfig = {
  "key": "female-family-caregiver-population-rate",
  "title": "家族の介護をしている女性の割合",
  "description": "15歳以上の女性のうち、ふだん家族の介護をしている人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。「介護をしている」は、家族の入浴や食事などの手助けをしていること。介護保険の認定の有無は問わない。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008584",
    "cdTab": "001-2022",
    "cdCat01": "2",
    "cdCat02": "00",
    "cdCat04": "0",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "1"
      ],
      "denominatorCodes": [
        "1",
        "2"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008584"
  },
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003222889",
        "cdTab": "001-2017",
        "cdCat01": "2",
        "cdCat03": "0",
        "cdCat04": "0",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1"
          ],
          "denominatorCodes": [
            "1",
            "2"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222889"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086526",
        "cdTab": "001",
        "cdCat02": "002",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "001"
          ],
          "denominatorCodes": [
            "001",
            "031"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086526"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2012,
      2017,
      2022
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
