import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dentalCariesRateAge18Months: MetricConfig = {
  "key": "dental-caries-rate-age-18-months",
  "title": "むし歯のある1歳6か月児の割合",
  "description": "市区町村の1歳6か月児歯科健診を受けた子どものうち、むし歯のある子の割合。",
  "note": "市区町村が実施した幼児歯科健診を受けた子どもが分母で、受けていない子どもは含まない。県による差は小さく、同じ値の県が多い。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065645",
    "cdTab": "130,920",
    "cdCat01": "120",
    "cdCat02": "100",
    "cdCat03": "240",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "130"
      ],
      "denominatorCodes": [
        "110"
      ]
    },
    "displayName": "地域保健・健康増進事業報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065645"
  },
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004045014",
        "cdTab": "130,920",
        "cdCat01": "120",
        "cdCat02": "100",
        "cdCat03": "240",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "130"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004045014"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004027779",
        "cdTab": "130,920",
        "cdCat01": "120",
        "cdCat02": "100",
        "cdCat03": "240",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "130"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004027779"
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
  "isActive": true,
};
