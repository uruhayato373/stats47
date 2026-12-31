import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const periodontalScreeningNoAbnormalityRate: MetricConfig = {
  "key": "periodontal-screening-no-abnormality-rate",
  "title": "歯周病検診で異常なしだった人の割合",
  "description": "市区町村が実施した歯周疾患検診の受診者のうち、異常を認めなかった人の割合。",
  "note": "年度ごとの集計。市区町村が健康増進事業として行う検診（40・50・60・70歳が対象）の集計で、職場や歯科医院で個別に受けた健診は含まない。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004064884",
    "cdTab": "400",
    "cdCat02": "000",
    "cdCat03": "000000",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "150"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "地域保健・健康増進事業報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004064884"
  },
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004044929",
        "cdTab": "400",
        "cdCat02": "000",
        "cdCat03": "000000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "150"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004044929"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004027886",
        "cdTab": "400",
        "cdCat02": "000",
        "cdCat03": "000000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "150"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004027886"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "regional-health-promotion-report",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2022
  },
  "yearFormat": "fiscal",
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
  "isActive": true,
};
