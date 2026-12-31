import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const householdsWithOutpatientRate: MetricConfig = {
  "key": "households-with-outpatient-rate",
  "title": "通院している人がいる世帯の割合",
  "description": "世帯のうち、通院している人がいる世帯の割合。",
  "note": "2019年の大規模調査の値。抽出調査で、世帯数は千世帯単位の推計値。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003442390",
    "cdTab": "145",
    "cdCat02": "130",
    "cdCat03": "110",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "120"
      ],
      "denominatorCodes": [
        "120",
        "130",
        "140"
      ]
    },
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003442390"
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
        "statsDataId": "0003201644",
        "cdTab": "145",
        "cdCat02": "130",
        "cdCat03": "110",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "120"
          ],
          "denominatorCodes": [
            "120",
            "130",
            "140"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003201644"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003169443",
        "cdTab": "145",
        "cdCat02": "130",
        "cdCat03": "110",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "120"
          ],
          "denominatorCodes": [
            "120",
            "130",
            "140"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003169443"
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
      2013,
      2016,
      2019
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
