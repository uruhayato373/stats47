import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const workerEmployerTrainingRate: MetricConfig = {
  "key": "worker-employer-training-rate",
  "title": "勤め先の研修や訓練を受けた人の割合",
  "subtitle": "有業者のうち・過去1年間",
  "description": "有業者のうち、調査前の1年間に勤め先が実施した職業訓練・自己啓発 (研修、講習会、勉強会など) を受けた人の割合。",
  "note": "調査年の10月1日現在の就業構造基本調査 (標本調査) の推計値。分母は実施の有無が分かる有業者 (不詳を除く)。勤め先と自発の両方をした人はそれぞれに数える。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008534",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat03": "0",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "11"
      ],
      "denominatorCodes": [
        "1",
        "2"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008534"
  },
  "supplementalSources": [
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003005033",
        "cdTab": "001",
        "cdCat02": "000",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "004"
          ],
          "denominatorCodes": [
            "003",
            "016"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003005033"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003090242",
        "cdCat02": "000",
        "cdTab": "021",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "007"
          ],
          "denominatorCodes": [
            "001",
            "033"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090242"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003222859",
        "cdCat01": "0",
        "cdCat03": "0",
        "cdTab": "001-2017",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "11"
          ],
          "denominatorCodes": [
            "1",
            "2"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222859"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007,
      2012,
      2017,
      2022
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
