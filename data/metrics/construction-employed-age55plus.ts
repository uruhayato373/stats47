import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const constructionEmployedAge55plus: MetricConfig = {
  "key": "construction-employed-age55plus",
  "title": "建設業の55歳以上就業者数",
  "description": "国勢調査における常住地別の建設業の55歳以上就業者数。産業大分類D（建設業）、労働力状態は就業者総数。",
  "note": "調査した年の10月1日現在の常住地別。建設業の事業所所在地別従業者数、勤務県、許可業者数とは集計対象が異なる。産業が建設業と回答された15歳以上の就業者を対象とし、産業不詳・分類不能は含まない。年齢構成は技能水準や技能継承の成否を表さない。",
  "unit": "人",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450610",
    "cdTab": "2020_05",
    "cdCat01": "0",
    "cdCat03": "D",
    "cdCat04": "0",
    "displayName": "総務省「令和2年国勢調査」就業状態等基本集計 第4表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450610",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "09",
        "10",
        "11",
        "12",
        "13",
        "14",
        "15",
        "16",
        "17",
        "18"
      ]
    }
  },
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003175083",
        "cdTab": "1",
        "cdCat01": "0000",
        "cdCat03": "0000",
        "cdCat05": "0160",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "1290",
            "1300",
            "1310",
            "1320",
            "1330",
            "1340",
            "1450"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003175083"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1985
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000030578",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat05": "005",
        "axisSum": {
          "axis": "cat04",
          "codes": [
            "009",
            "010",
            "011",
            "012",
            "013",
            "014",
            "015"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000030578"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1990
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000031528",
        "cdCat01": "000",
        "cdCat02": "000",
        "cdCat04": "005",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "211",
            "212",
            "213",
            "214",
            "215",
            "216",
            "585"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000031528"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033081",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat05": "005",
        "axisSum": {
          "axis": "cat04",
          "codes": [
            "009",
            "010",
            "011",
            "012",
            "013",
            "014",
            "015"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033081"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003052129",
        "cdTab": "340",
        "cdCat01": "000",
        "cdCat03": "000",
        "cdCat04": "015",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "211",
            "212",
            "213",
            "214",
            "215",
            "216",
            "585"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003052129"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1980
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000030013",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat05": "005",
        "axisSum": {
          "axis": "cat04",
          "codes": [
            "009",
            "010",
            "011",
            "012",
            "013",
            "014",
            "015"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000030013"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1995
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000032355",
        "cdCat01": "000",
        "cdCat02": "000",
        "cdCat04": "005",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "009",
            "010",
            "011",
            "012",
            "013",
            "014",
            "015"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000032355"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033954",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat05": "005",
        "axisSum": {
          "axis": "cat04",
          "codes": [
            "211",
            "212",
            "213",
            "214",
            "215",
            "216",
            "585"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033954"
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
      1980,
      1985,
      1990,
      1995,
      2000,
      2005,
      2010,
      2015,
      2020
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "isActive": true
};
