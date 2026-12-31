import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const adultPneumococcalVaccinationCount: MetricConfig = {
  "key": "adult-pneumococcal-vaccination-count",
  "title": "65歳以上で肺炎球菌ワクチンの定期接種を受けた人数",
  "description": "市区町村が実施した定期の予防接種で、成人用肺炎球菌ワクチンを接種した人のうち、65歳相当から100歳相当までの5歳刻みの年齢区分の合計。",
  "note": "年度ごとの集計。市区町村が実施した定期接種の人数で、対象外の人が自費などで受けた任意接種は含まない。持病などで対象になる60〜64歳の人は除いた。接種率ではなく人数のため、人口10万人当たりの値は高齢者の割合が高い県ほど高くなりやすい。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065671",
    "cdTab": "360",
    "cdCat01": "120",
    "cdCat03": "100",
    "displayName": "地域保健・健康増進事業報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065671",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "650",
        "660",
        "670",
        "680",
        "690",
        "700",
        "710",
        "720"
      ]
    }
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
        "cdCat03": "100",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "650",
            "660",
            "670",
            "680",
            "690",
            "700",
            "710",
            "720"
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
        "cdCat03": "100",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "650",
            "660",
            "670",
            "680",
            "690",
            "700",
            "710",
            "720"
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
