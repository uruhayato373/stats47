import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const husbandHouseworkChildcare2hoursPlusRate: MetricConfig = {
  "key": "husband-housework-childcare-2hours-plus-rate",
  "title": "夫の家事・育児が1日2時間以上の世帯の割合",
  "description": "6歳未満の子がいる世帯のうち、夫のふだんの家事・育児時間が1日2時間以上の世帯の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。6歳未満の子がいる夫婦と子どもの世帯(親と同居を含む)が対象。時間は仕事のある日などの1日当たりの家事と育児の合計。育児をしていないと答えた夫も分母に含む。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008627",
    "cdTab": "003-2022",
    "cdCat01": "0",
    "cdCat03": "0",
    "cdCat04": "0",
    "cdCat05": "0",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "13",
        "14",
        "15",
        "16"
      ],
      "denominatorCodes": [
        "11",
        "12",
        "13",
        "14",
        "15",
        "16",
        "2"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008627"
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
        "statsDataId": "0003222899",
        "cdTab": "003-2017",
        "cdCat01": "0",
        "cdCat02": "0",
        "cdCat04": "0",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "13",
            "14",
            "15",
            "16"
          ],
          "denominatorCodes": [
            "11",
            "12",
            "13",
            "14",
            "15",
            "16",
            "2"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222899"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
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
