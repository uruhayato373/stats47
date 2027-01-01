import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nonprimaryEnterprisesUnder5Employees: MetricConfig = {
  "key": "nonprimary-enterprises-under5-employees",
  "title": "常用雇用者0〜4人企業の従業者数",
  "description": "経済センサスの企業等に関する集計における、本所所在地別の常用雇用者0〜4人企業の従業者数。会社企業と個人経営の合計。",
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
    "cdCat02": "01"
  },
  "supplementalSources": [
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003090079",
        "cdCat02": "000",
        "cdCat03": "007",
        "cdCat04": "950",
        "cdCat05": "006",
        "cdTab": "005",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "007",
            "012"
          ]
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090079"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003111177",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat04": "001",
        "cdCat05": "270",
        "cdTab": "231",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "004",
            "001"
          ]
        },
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003111177"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218825",
        "cdCat02": "010",
        "cdCat03": "00800",
        "cdTab": "005",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "085",
            "070"
          ]
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218825"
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
