import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const broadcastMediaTimeAll: MetricConfig = {
  "key": "broadcast-media-time-all",
  "title": "テレビ・ラジオ・新聞・雑誌の総平均時間",
  "subtitle": "10歳以上・男女計・週全体の1日あたり",
  "note": "有業者・無業者などの区分をせず、10歳以上の全員を対象にした総平均時間で、その行動をしなかった人も0分として平均に含む。テレビ・ラジオ・新聞・雑誌は調査上1つの行動分類で、4種類を別々には取れない。1986年と1991年は15歳以上、1996年からは10歳以上が対象。",
  "description": "社会生活基本調査の生活時間表で、10歳以上の男女計・週全体について、1日のうちテレビ・ラジオ・新聞・雑誌に費やした総平均時間。",
  "unit": "分",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003457337",
    "cdTab": "202108A07B06",
    "cdCat01": "1",
    "cdCat02": "99000",
    "cdCat03": "0",
    "cdCat04": "12",
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003457337",
  },
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003198750",
        "cdTab": "2016A7",
        "cdCat01": "1",
        "cdCat03": "0",
        "cdCat04": "0",
        "cdCat05": "H0712",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003198750"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003066915",
        "cdCat01": "001",
        "cdCat02": "001",
        "cdCat03": "018",
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003066915"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003003341",
        "cdTab": "006",
        "cdCat01": "001",
        "cdCat02": "001",
        "cdCat03": "013",
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003003341"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1986
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000090197",
        "cdCat01": "001",
        "cdCat02": "000",
        "cdCat03": "012",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000090197"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "valueNotation": "hours-minutes"
    },
    {
      "years": [
        1991
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000090639",
        "cdCat01": "000",
        "cdCat02": "001",
        "cdCat03": "013",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000090639"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "valueNotation": "hours-minutes"
    },
    {
      "years": [
        1996
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000091272",
        "cdCat01": "001",
        "cdCat02": "000",
        "cdCat03": "013",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000091272"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "valueNotation": "hours-minutes"
    },
    {
      "years": [
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000092128",
        "cdCat01": "001",
        "cdCat02": "000",
        "cdCat03": "013",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000092128"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "valueNotation": "hours-minutes"
    }
  ],
  "entities": [
    "prefecture",
  ],
  "years": {
    "years": [
      1986,
      1991,
      1996,
      2001,
      2006,
      2011,
      2016,
      2021
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};
