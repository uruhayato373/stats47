import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const communityFarmingCombineHarvesterUseShare: MetricConfig = {
  "key": "community-farming-combine-harvester-use-share",
  "title": "コンバインを使う集落営農の割合",
  "description": "集落営農のうち、組織の作業でコンバインを使った組織の割合。",
  "note": "集落営農は、集落を単位に農家が共同で農業生産に取り組む組織。毎年2月1日現在の調査。個人での利用を除き、組織の作業で使った機械を数える。複数回答。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004046816",
    "areaTables": "community-farming-prefecture-2024-machinery",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1005"
      ],
      "denominatorCodes": [
        "1001"
      ]
    },
    "displayName": "集落営農実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004046816"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004037870",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1005"
      ],
      "denominatorCodes": [
        "1001"
      ]
    },
    "areaTables": "community-farming-machinery-2024",
    "displayName": "集落営農実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004037870"
  },
  "supplementalSources": [
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002119149",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1005"
          ],
          "denominatorCodes": [
            "1001"
          ]
        },
        "areaTables": "community-farming-machinery-2023",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002119149"
      },
      "reason": "2023年の県の値は、市町村別統計の県の計の行にある。県の表が無い8県は値なし",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002015143",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1005"
          ],
          "denominatorCodes": [
            "1001"
          ]
        },
        "areaTables": "community-farming-machinery-2022",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002015143"
      },
      "reason": "2022年の県の値は、市町村別統計の県の計の行にある。県の表が無い5県は値なし",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001922890",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "005"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "areaTables": "community-farming-machinery-2021",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001922890"
      },
      "reason": "2021年の県の値は、市町村別統計の県の計の行にある。県の表が無い8県は値なし",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002119149",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1005"
          ],
          "denominatorCodes": [
            "1001"
          ]
        },
        "areaTables": "community-farming-machinery-2023",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002119149"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002015143",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1005"
          ],
          "denominatorCodes": [
            "1001"
          ]
        },
        "areaTables": "community-farming-machinery-2022",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002015143"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001922890",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "005"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "areaTables": "community-farming-machinery-2021",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001922890"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "community-farming-survey",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2021,
    "to": 2024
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
