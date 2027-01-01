import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nonprimaryEnterprisesEmployees: MetricConfig = {
  "key": "nonprimary-enterprises-employees",
  "title": "非農林漁業の企業従業者数（会社・個人）",
  "description": "経済センサスの企業等に関する集計における、本所所在地別の非農林漁業の企業従業者数（会社・個人）。会社企業と個人経営の合計。",
  "note": "2021年は6月1日現在の値。非農林漁業（公務を除く）の会社企業と個人経営を合算し、会社以外の法人を除く。複数事業所企業は企業全体を本所所在地へ集計し、個人経営も同一経営者の複数事業所を一企業にまとめる。勤務県別の事業所・従業者数とは異なる。常用雇用者0〜4人は統計上の規模区分であり、法令上の中小企業・小規模企業の定義ではない。従業者数には個人業主、無給家族従業者、有給役員等を含むため、常用雇用者数とは異なる。",
  "unit": "人",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004006264",
    "cdCat01": "CR",
    "axisSum": {
      "axis": "cat03",
      "codes": [
        "11",
        "2"
      ]
    },
    "displayName": "総務省「令和3年経済センサス‐活動調査」企業等に関する集計 第3-1表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004006264",
    "cdTab": "211-2021",
    "cdCat02": "00"
  },
  "supplementalSources": [
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003111157",
        "cdCat02": "270",
        "cdTab": "237",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "004",
            "001"
          ]
        },
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003111157"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003032897",
        "cdCat02": "021",
        "cdCat04": "000",
        "cdTab": "004",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "002",
            "004"
          ]
        },
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003032897"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218802",
        "cdCat03": "00800",
        "cdTab": "4450",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "040",
            "070"
          ]
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218802"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003085557",
        "cdCat02": "950",
        "cdTab": "859",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "007",
            "012"
          ]
        },
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003085557"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "years": {
    "years": [
      2009,
      2012,
      2014,
      2016,
      2021
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "isActive": true
};
