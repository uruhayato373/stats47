import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hospitalHomeNursingProviderRate: MetricConfig = {
  "key": "hospital-home-nursing-provider-rate",
  "title": "訪問看護をする病院の割合",
  "description": "病院のうち、在宅の患者への訪問看護・指導を行った施設の割合。",
  "note": "病院の所在地で数える。3年に1度の詳しい調査の値。9月の1か月間の実績。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004002031",
    "cdTab": "54",
    "cdCat03": "1",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "11"
      ],
      "denominatorCodes": [
        "1"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004002031"
  },
  "denominator": "none",
  "surveyId": "medical-facility-survey",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003300572",
        "cdTab": "54",
        "cdCat03": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "11"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003300572"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003093403",
        "cdTab": "54",
        "cdCat03": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "11"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003093403"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2011,
      2017,
      2020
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
