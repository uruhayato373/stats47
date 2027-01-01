import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const medicalCareTimePatients: MetricConfig = {
  "key": "medical-care-time-patients",
  "title": "受診・療養をする人の受診・療養時間",
  "subtitle": "10歳以上・行動した人だけの1日平均",
  "description": "受診や療養をした人（10歳以上）だけを対象にした、その行動の1日あたりの平均時間。",
  "note": "10歳以上の標本調査。週全体の平均は平日・土曜日・日曜日を日数で重み付けした値。2021年調査は新型コロナウイルス感染症の流行期間にあたる。その行動をしなかった人は平均に含めないので、全員を対象にした平均時間とは異なる。行動した人が少ない行動は県ごとの誤差が大きい。1991年は15歳以上、1996年からは10歳以上が対象。",
  "unit": "分",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003457339",
    "cdTab": "202109A08B07",
    "cdCat01": "1",
    "cdCat02": "99000",
    "cdCat03": "0",
    "cdCat04": "19",
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003457339"
  },
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003198769",
        "cdCat01": "1",
        "cdCat03": "0",
        "cdCat04": "0",
        "cdCat05": "0",
        "cdCat06": "0",
        "cdCat07": "H0819",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003198769"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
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
        "cdCat03": "048",
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003066915"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003003341",
        "cdTab": "007",
        "cdCat01": "001",
        "cdCat02": "001",
        "cdCat03": "020",
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003003341"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000092129",
        "cdCat01": "001",
        "cdCat02": "000",
        "cdCat03": "020",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000092129"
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
        "statsDataId": "0000091273",
        "cdCat01": "001",
        "cdCat02": "000",
        "cdCat03": "020",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000091273"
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
        "statsDataId": "0000090640",
        "cdCat01": "000",
        "cdCat02": "001",
        "cdCat03": "019",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000090640"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "valueNotation": "hours-minutes"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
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
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
