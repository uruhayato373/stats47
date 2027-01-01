import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const secondaryActivityTimeAll: MetricConfig = {
  "key": "secondary-activity-time-all",
  "title": "仕事や家事など義務的な活動の時間",
  "subtitle": "10歳以上・男女計",
  "description": "10歳以上の人の1日あたりの平均で、通勤・通学、仕事、学業、家事、介護・看護、育児、買い物をあわせた、社会生活を営むうえで義務的な性格の強い活動の時間。",
  "note": "10歳以上の標本調査。週全体の平均は平日・土曜日・日曜日を日数で重み付けした値。2021年調査は新型コロナウイルス感染症の流行期間にあたる。1986年と1991年は15歳以上、1996年からは10歳以上が対象。",
  "unit": "分",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003457337",
    "cdTab": "202108A07B06",
    "cdCat01": "1",
    "cdCat02": "99000",
    "cdCat03": "0",
    "cdCat04": "R2",
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003457337"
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
        "statsDataId": "0003198750",
        "cdCat01": "1",
        "cdCat03": "0",
        "cdCat04": "0",
        "cdCat05": "H07R2",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003198750"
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
        "cdCat03": "028",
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
        "cdTab": "006",
        "cdCat01": "001",
        "cdCat02": "001",
        "cdCat03": "025",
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
        "statsDataId": "0000092128",
        "cdCat01": "001",
        "cdCat02": "000",
        "cdCat03": "023",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000092128"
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
        "cdCat03": "023",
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
        1991
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000090639",
        "cdCat01": "000",
        "cdCat02": "001",
        "cdCat03": "023",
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
        1986
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000090197",
        "cdCat01": "001",
        "cdCat02": "000",
        "cdCat03": "022",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000090197"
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
