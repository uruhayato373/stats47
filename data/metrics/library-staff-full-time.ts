import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const libraryStaffFullTime: MetricConfig = {
  "isActive": true,
  "key": "library-staff-full-time",
  "title": "図書館職員数",
  "subtitle": "専任",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010107",
    "cdCat01": "G140201",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": "all",
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "人/100km²",
        "decimalPlaces": 2
      }
    ]
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003348923",
    "cdCat01": "100",
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348923"
  },
  "cityValueCorrections": [
    {
      "areaCode": "01100",
      "year": 2015,
      "sourceValue": 0,
      "value": 91,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "04100",
      "year": 2015,
      "sourceValue": 0,
      "value": 102,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "11100",
      "year": 2015,
      "sourceValue": 0,
      "value": 191,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "12100",
      "year": 2015,
      "sourceValue": 0,
      "value": 157,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "14100",
      "year": 2015,
      "sourceValue": 0,
      "value": 325,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "14130",
      "year": 2015,
      "sourceValue": 0,
      "value": 81,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "14150",
      "year": 2015,
      "sourceValue": 0,
      "value": 28,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "15100",
      "year": 2015,
      "sourceValue": 0,
      "value": 80,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "22100",
      "year": 2015,
      "sourceValue": 0,
      "value": 92,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "22130",
      "year": 2015,
      "sourceValue": 0,
      "value": 49,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "23100",
      "year": 2015,
      "sourceValue": 0,
      "value": 198,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "26100",
      "year": 2015,
      "sourceValue": 0,
      "value": 208,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "27100",
      "year": 2015,
      "sourceValue": 0,
      "value": 154,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "27140",
      "year": 2015,
      "sourceValue": 0,
      "value": 80,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "28100",
      "year": 2015,
      "sourceValue": 0,
      "value": 46,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "33100",
      "year": 2015,
      "sourceValue": 0,
      "value": 66,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "34100",
      "year": 2015,
      "sourceValue": 0,
      "value": 23,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "40100",
      "year": 2015,
      "sourceValue": 0,
      "value": 19,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "40130",
      "year": 2015,
      "sourceValue": 0,
      "value": 66,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "43100",
      "year": 2015,
      "sourceValue": 0,
      "value": 45,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "01100",
      "year": 2011,
      "sourceValue": 0,
      "value": 101,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "04100",
      "year": 2011,
      "sourceValue": 0,
      "value": 119,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "11100",
      "year": 2011,
      "sourceValue": 0,
      "value": 263,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "12100",
      "year": 2011,
      "sourceValue": 0,
      "value": 153,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "14100",
      "year": 2011,
      "sourceValue": 0,
      "value": 287,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "14130",
      "year": 2011,
      "sourceValue": 0,
      "value": 84,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "14150",
      "year": 2011,
      "sourceValue": 0,
      "value": 33,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "15100",
      "year": 2011,
      "sourceValue": 0,
      "value": 93,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "22100",
      "year": 2011,
      "sourceValue": 0,
      "value": 89,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "22130",
      "year": 2011,
      "sourceValue": 0,
      "value": 83,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "23100",
      "year": 2011,
      "sourceValue": 0,
      "value": 231,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "26100",
      "year": 2011,
      "sourceValue": 0,
      "value": 226,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "27100",
      "year": 2011,
      "sourceValue": 0,
      "value": 154,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "27140",
      "year": 2011,
      "sourceValue": 0,
      "value": 84,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "28100",
      "year": 2011,
      "sourceValue": 0,
      "value": 53,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "33100",
      "year": 2011,
      "sourceValue": 0,
      "value": 76,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "34100",
      "year": 2011,
      "sourceValue": 0,
      "value": 21,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "40100",
      "year": 2011,
      "sourceValue": 0,
      "value": 18,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "40130",
      "year": 2011,
      "sourceValue": 0,
      "value": 70,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    }
  ],
  "note": "市区町村の値は施設がある市区町村で数える。政令指定都市の市全体の値は、区ごとの値を合計した。",
  "supplementalSources": [
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003080129",
        "cdCat01": "100",
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003080129"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた2011年度の回の表から補う",
      "entities": [
        "city"
      ]
    }
  ]
};
