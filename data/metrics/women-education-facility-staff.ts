import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const womenEducationFacilityStaff: MetricConfig = {
  "key": "women-education-facility-staff",
  "title": "女性教育施設の職員数",
  "subtitle": "総数",
  "description": "女性教育施設で働く職員の人数。専任・兼任・非常勤・指定管理者の合計。",
  "note": "女性教育施設が対象。調査年の10月1日現在の状況。市区町村の値は施設がある市区町村で数える。政令指定都市の市全体の値は、区ごとの値を合計した。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348674",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "00000200",
        "00000600",
        "00001000",
        "00001400"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348674"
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
        "statsDataId": "0003079976",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "00000200",
            "00000600",
            "00001000",
            "00001400"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079976"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003080129",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "220",
            "230",
            "240",
            "242"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003080129"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた2011年度の回の表から補う",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003022668",
        "cdCat01": "190",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003022668"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた2008年度の回の表から補う",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに2015年より後の県別の表が無い"
  },
  "entities": [
    "prefecture",
    "city"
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
    "colorSchemeType": "sequential"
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
      },
      {
        "type": "series",
        "metric": "women-education-facility-instruction-staff",
        "label": "指導系職員"
      }
    ]
  },
  "isActive": true,
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003348923",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "220",
        "230",
        "240",
        "242"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348923"
  },
  "cityValueCorrections": [
    {
      "areaCode": "01100",
      "year": 2015,
      "sourceValue": 0,
      "value": 139,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "04100",
      "year": 2015,
      "sourceValue": 0,
      "value": 43,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "11100",
      "year": 2015,
      "sourceValue": 0,
      "value": 54,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "12100",
      "year": 2015,
      "sourceValue": 0,
      "value": 39,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "14100",
      "year": 2015,
      "sourceValue": 0,
      "value": 6,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "14130",
      "year": 2015,
      "sourceValue": 0,
      "value": 13,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "14150",
      "year": 2015,
      "sourceValue": 0,
      "value": 18,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "15100",
      "year": 2015,
      "sourceValue": 0,
      "value": 87,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "22100",
      "year": 2015,
      "sourceValue": 0,
      "value": 49,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "22130",
      "year": 2015,
      "sourceValue": 0,
      "value": 13,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "23100",
      "year": 2015,
      "sourceValue": 0,
      "value": 81,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "26100",
      "year": 2015,
      "sourceValue": 0,
      "value": 35,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "27100",
      "year": 2015,
      "sourceValue": 0,
      "value": 12,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "27140",
      "year": 2015,
      "sourceValue": 0,
      "value": 6,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "28100",
      "year": 2015,
      "sourceValue": 0,
      "value": 43,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "33100",
      "year": 2015,
      "sourceValue": 0,
      "value": 28,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "34100",
      "year": 2015,
      "sourceValue": 0,
      "value": 31,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "40100",
      "year": 2015,
      "sourceValue": 0,
      "value": 1,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "43100",
      "year": 2015,
      "sourceValue": 0,
      "value": 15,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "01100",
      "year": 2011,
      "sourceValue": 0,
      "value": 27,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "04100",
      "year": 2011,
      "sourceValue": 0,
      "value": 47,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "11100",
      "year": 2011,
      "sourceValue": 0,
      "value": 54,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "12100",
      "year": 2011,
      "sourceValue": 0,
      "value": 32,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "14100",
      "year": 2011,
      "sourceValue": 0,
      "value": 6,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "14130",
      "year": 2011,
      "sourceValue": 0,
      "value": 13,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "14150",
      "year": 2011,
      "sourceValue": 0,
      "value": 23,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "15100",
      "year": 2011,
      "sourceValue": 0,
      "value": 103,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "22100",
      "year": 2011,
      "sourceValue": 0,
      "value": 47,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "22130",
      "year": 2011,
      "sourceValue": 0,
      "value": 10,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "23100",
      "year": 2011,
      "sourceValue": 0,
      "value": 73,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "26100",
      "year": 2011,
      "sourceValue": 0,
      "value": 26,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "27100",
      "year": 2011,
      "sourceValue": 0,
      "value": 19,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "27140",
      "year": 2011,
      "sourceValue": 0,
      "value": 6,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "28100",
      "year": 2011,
      "sourceValue": 0,
      "value": 43,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "33100",
      "year": 2011,
      "sourceValue": 0,
      "value": 28,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "34100",
      "year": 2011,
      "sourceValue": 0,
      "value": 25,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "40100",
      "year": 2011,
      "sourceValue": 0,
      "value": 3,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "40130",
      "year": 2011,
      "sourceValue": 0,
      "value": 5,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    }
  ]
};
