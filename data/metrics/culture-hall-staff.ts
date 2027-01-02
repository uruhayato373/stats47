import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const cultureHallStaff: MetricConfig = {
  "key": "culture-hall-staff",
  "title": "文化会館（劇場・音楽堂等）の職員数",
  "subtitle": "総数",
  "description": "文化会館（2015年度の調査からは劇場・音楽堂等）で働く職員の合計人数。",
  "note": "民間の施設も含む。2011年度までの調査では「文化会館」という区分。各年度の調査時点の人数。市区町村の値は2011年度と2015年度で、施設がある市区町村で数える。政令指定都市の市全体の値は、区ごとの値を合計した。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348925",
    "cdCat01": "270",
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
        "metric": "culture-hall-instruction-staff",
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
        "cdCat01": "270",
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
        "cdCat01": "270",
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
            "310",
            "320",
            "330",
            "332"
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
        "333",
        "334",
        "335",
        "336"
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
      "value": 201,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "04100",
      "year": 2015,
      "sourceValue": 0,
      "value": 228,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "11100",
      "year": 2015,
      "sourceValue": 0,
      "value": 270,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "12100",
      "year": 2015,
      "sourceValue": 0,
      "value": 115,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "14100",
      "year": 2015,
      "sourceValue": 0,
      "value": 662,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "14130",
      "year": 2015,
      "sourceValue": 0,
      "value": 197,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "14150",
      "year": 2015,
      "sourceValue": 0,
      "value": 93,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "15100",
      "year": 2015,
      "sourceValue": 0,
      "value": 165,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "22100",
      "year": 2015,
      "sourceValue": 0,
      "value": 131,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "22130",
      "year": 2015,
      "sourceValue": 0,
      "value": 144,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "23100",
      "year": 2015,
      "sourceValue": 0,
      "value": 296,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "26100",
      "year": 2015,
      "sourceValue": 0,
      "value": 261,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "27100",
      "year": 2015,
      "sourceValue": 0,
      "value": 358,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "27140",
      "year": 2015,
      "sourceValue": 0,
      "value": 111,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "28100",
      "year": 2015,
      "sourceValue": 0,
      "value": 78,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "33100",
      "year": 2015,
      "sourceValue": 0,
      "value": 72,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "34100",
      "year": 2015,
      "sourceValue": 0,
      "value": 148,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "40100",
      "year": 2015,
      "sourceValue": 0,
      "value": 180,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "40130",
      "year": 2015,
      "sourceValue": 0,
      "value": 270,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "43100",
      "year": 2015,
      "sourceValue": 0,
      "value": 109,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003348925"
    },
    {
      "areaCode": "01100",
      "year": 2011,
      "sourceValue": 0,
      "value": 185,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "04100",
      "year": 2011,
      "sourceValue": 0,
      "value": 217,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "11100",
      "year": 2011,
      "sourceValue": 0,
      "value": 242,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "12100",
      "year": 2011,
      "sourceValue": 0,
      "value": 222,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "14100",
      "year": 2011,
      "sourceValue": 0,
      "value": 690,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "14130",
      "year": 2011,
      "sourceValue": 0,
      "value": 165,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "14150",
      "year": 2011,
      "sourceValue": 0,
      "value": 83,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "15100",
      "year": 2011,
      "sourceValue": 0,
      "value": 117,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "22100",
      "year": 2011,
      "sourceValue": 0,
      "value": 73,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "22130",
      "year": 2011,
      "sourceValue": 0,
      "value": 128,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "23100",
      "year": 2011,
      "sourceValue": 0,
      "value": 311,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "26100",
      "year": 2011,
      "sourceValue": 0,
      "value": 274,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "27100",
      "year": 2011,
      "sourceValue": 0,
      "value": 381,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "27140",
      "year": 2011,
      "sourceValue": 0,
      "value": 154,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "28100",
      "year": 2011,
      "sourceValue": 0,
      "value": 72,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "33100",
      "year": 2011,
      "sourceValue": 0,
      "value": 160,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "34100",
      "year": 2011,
      "sourceValue": 0,
      "value": 241,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "40100",
      "year": 2011,
      "sourceValue": 0,
      "value": 141,
      "reason": "市区町村別の表の政令指定都市の行には区の施設の職員が入っていない。区の行を足した値に置き換える（政令指定都市・市・町村別の表の計と同じ数え方で一致することを確認）。",
      "sourceUrl": "https://www.e-stat.go.jp/dbview?sid=0003080091"
    },
    {
      "areaCode": "40130",
      "year": 2011,
      "sourceValue": 0,
      "value": 304,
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
