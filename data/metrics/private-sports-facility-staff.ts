import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const privateSportsFacilityStaff: MetricConfig = {
  "key": "private-sports-facility-staff",
  "title": "民間体育施設の職員数",
  "subtitle": "総数",
  "description": "民間体育施設で働く職員の合計人数。",
  "note": "各年度の調査時点の人数。市区町村の値は2011年度と2015年度で、施設がある市区町村で数える。政令指定都市の市全体の値は、区ごとの値を合計した。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348925",
    "cdCat01": "250",
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348925"
  },
  "surveyId": "social-education-survey",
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
        "metric": "private-sports-facility-instruction-staff",
        "label": "指導系職員"
      }
    ]
  },
  "supplementalSources": [
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003080091",
        "cdCat01": "250",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003080091"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた2011年度の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003022668",
        "cdCat01": "250",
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
            "280",
            "290",
            "300"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003080129"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた2011年度の回の表から補う",
      "entities": [
        "city"
      ]
    }
  ],
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003348923",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "280",
        "290",
        "300"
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
      "value": 1864,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "04100",
      "year": 2015,
      "sourceValue": 0,
      "value": 1082,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "11100",
      "year": 2015,
      "sourceValue": 0,
      "value": 674,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "12100",
      "year": 2015,
      "sourceValue": 0,
      "value": 900,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "14100",
      "year": 2015,
      "sourceValue": 0,
      "value": 1825,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "14130",
      "year": 2015,
      "sourceValue": 0,
      "value": 2765,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "14150",
      "year": 2015,
      "sourceValue": 0,
      "value": 811,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "15100",
      "year": 2015,
      "sourceValue": 0,
      "value": 622,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "22100",
      "year": 2015,
      "sourceValue": 0,
      "value": 622,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "22130",
      "year": 2015,
      "sourceValue": 0,
      "value": 559,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "23100",
      "year": 2015,
      "sourceValue": 0,
      "value": 1142,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "26100",
      "year": 2015,
      "sourceValue": 0,
      "value": 669,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "27100",
      "year": 2015,
      "sourceValue": 0,
      "value": 281,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "27140",
      "year": 2015,
      "sourceValue": 0,
      "value": 1058,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "28100",
      "year": 2015,
      "sourceValue": 0,
      "value": 1444,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "33100",
      "year": 2015,
      "sourceValue": 0,
      "value": 840,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "34100",
      "year": 2015,
      "sourceValue": 0,
      "value": 1126,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "40100",
      "year": 2015,
      "sourceValue": 0,
      "value": 228,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "40130",
      "year": 2015,
      "sourceValue": 0,
      "value": 1786,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "43100",
      "year": 2015,
      "sourceValue": 0,
      "value": 251,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "01100",
      "year": 2011,
      "sourceValue": 0,
      "value": 1571,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "04100",
      "year": 2011,
      "sourceValue": 0,
      "value": 945,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "11100",
      "year": 2011,
      "sourceValue": 0,
      "value": 1338,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "12100",
      "year": 2011,
      "sourceValue": 0,
      "value": 1972,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "14100",
      "year": 2011,
      "sourceValue": 0,
      "value": 2906,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "14130",
      "year": 2011,
      "sourceValue": 0,
      "value": 2199,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "14150",
      "year": 2011,
      "sourceValue": 0,
      "value": 1290,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "15100",
      "year": 2011,
      "sourceValue": 0,
      "value": 1004,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "22100",
      "year": 2011,
      "sourceValue": 0,
      "value": 576,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "22130",
      "year": 2011,
      "sourceValue": 0,
      "value": 571,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "23100",
      "year": 2011,
      "sourceValue": 0,
      "value": 752,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "26100",
      "year": 2011,
      "sourceValue": 0,
      "value": 810,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "27100",
      "year": 2011,
      "sourceValue": 0,
      "value": 317,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "27140",
      "year": 2011,
      "sourceValue": 0,
      "value": 810,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "28100",
      "year": 2011,
      "sourceValue": 0,
      "value": 1198,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "33100",
      "year": 2011,
      "sourceValue": 0,
      "value": 900,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "34100",
      "year": 2011,
      "sourceValue": 0,
      "value": 527,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "40100",
      "year": 2011,
      "sourceValue": 0,
      "value": 391,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "40130",
      "year": 2011,
      "sourceValue": 0,
      "value": 1968,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    }
  ],
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "isActive": true
};
