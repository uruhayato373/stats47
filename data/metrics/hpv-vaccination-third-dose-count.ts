import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hpvVaccinationThirdDoseCount: MetricConfig = {
  "key": "hpv-vaccination-third-dose-count",
  "title": "HPVワクチンの3回目を接種した女性の人数",
  "description": "市区町村が実施した定期の予防接種で、ヒトパピローマウイルス（HPV）ワクチンの第3回を接種した人の数。",
  "note": "小学6年生から高校1年生に当たる年齢の女子の人数。2022年度からは、接種の機会を逃した1997〜2005年度生まれの女性へのキャッチアップ接種を含む。市区町村が実施した定期接種の人数で、対象外の人が自費などで受けた任意接種は含まない。接種率ではなく人数のため、対象年齢の女性が多い県ほど多くなりやすい。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065671",
    "cdTab": "360",
    "cdCat01": "120",
    "cdCat02": "400",
    "axisSum": {
      "axis": "cat03",
      "codes": [
        "110",
        "120"
      ]
    },
    "displayName": "地域保健・健康増進事業報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065671"
  },
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004045045",
        "cdTab": "360",
        "cdCat01": "120",
        "cdCat02": "400",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "110",
            "120"
          ]
        },
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004045045"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004027810",
        "cdTab": "360",
        "cdCat01": "120",
        "cdCat02": "400",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "110",
            "120"
          ]
        },
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004027810"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
};
