import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicSportsInternetComputerRate: MetricConfig = {
  "key": "public-sports-internet-computer-rate",
  "title": "ネット接続パソコンを置く公共スポーツ施設の割合",
  "description": "社会体育施設のうち、インターネットにつながるコンピュータを置くものの割合。",
  "note": "社会体育施設（公民館などとは別に、地方公共団体などがスポーツのために置く施設）が対象。調査年の10月1日現在の状況。施設を設置の単位（団体）でまとめて数える。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348904",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "882"
      ],
      "denominatorCodes": [
        "002"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348904"
  },
  "denominator": "none",
  "surveyId": "social-education-survey",
  "supplementalSources": [
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003080045",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "882"
          ],
          "denominatorCodes": [
            "002"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003080045"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003021068",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "050"
          ],
          "denominatorCodes": [
            "020"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003021068"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに2015年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2011,
      2015
    ]
  },
  "yearFormat": "fiscal",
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
  "isActive": true
};
