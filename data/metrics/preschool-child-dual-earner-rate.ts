import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const preschoolChildDualEarnerRate: MetricConfig = {
  "key": "preschool-child-dual-earner-rate",
  "title": "6歳未満の子がいる夫婦の共働き率",
  "description": "6歳未満の子がいる夫婦と子どもの世帯のうち、夫婦ともに仕事をしている世帯の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。親と同居する世帯は含まない。育児休業中の人は仕事をしているに含む。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008624",
    "cdTab": "003-2022",
    "cdCat01": "0",
    "cdCat02": "31",
    "cdCat03": "00",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "1"
      ],
      "denominatorCodes": [
        "1",
        "2",
        "3",
        "4"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008624"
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
        "statsDataId": "0003222878",
        "cdTab": "003-2017",
        "cdCat01": "31",
        "cdCat02": "00",
        "cdCat03": "0",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "1"
          ],
          "denominatorCodes": [
            "1",
            "2",
            "3",
            "4"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222878"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086547",
        "cdTab": "006",
        "cdCat02": "000",
        "cdCat03": "004",
        "cdCat04": "000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "001"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086547"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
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
