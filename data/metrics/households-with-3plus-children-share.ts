import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const householdsWith3plusChildrenShare: MetricConfig = {
  "key": "households-with-3plus-children-share",
  "title": "子どものいる世帯のうち子どもが3人以上の割合",
  "description": "子どものいる世帯のうち、18歳未満の未婚の子が3人以上いる世帯の割合。",
  "note": "2019年の大規模調査の値。抽出調査で、世帯数は千世帯単位の推計値。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003441537",
    "cdTab": "4400",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "5"
      ],
      "denominatorCodes": [
        "2"
      ]
    },
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003441537"
  },
  "denominator": "none",
  "surveyId": "comprehensive-living-conditions-survey",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218562",
        "cdTab": "9680",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "5"
          ],
          "denominatorCodes": [
            "2"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218562"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "e-Stat のデータベースに2019年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2016,
      2019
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
