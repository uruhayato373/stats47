import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const sportsParticipationRateSkiing: MetricConfig = {
  "key": "sports-participation-rate-skiing",
  "title": "スキー・スノーボードの行動者率",
  "note": "1986年と1991年は15歳以上、1996年からは10歳以上が対象。1991年まではスキーだけの割合。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003456409",
    "cdCat03": "16",
    "cdCat01": "0",
    "cdCat02": "99000",
    "displayName": "社会生活基本調査",
  },
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003188460",
        "cdCat04": "H0916",
        "cdTab": "2016A9",
        "cdCat01": "0",
        "cdCat03": "0",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003188460"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1996
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000091282",
        "cdCat01": "000",
        "cdCat02": "033",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000091282"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000092164",
        "cdCat01": "000",
        "cdCat02": "015",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000092164"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000093551",
        "cdCat01": "001",
        "cdCat02": "017",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000093551"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065326",
        "cdCat02": "001",
        "cdCat01": "042",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065326"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1986
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000090207",
        "cdCat01": "000",
        "cdCat02": "055",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000090207"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1991
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000090651",
        "cdCat01": "000",
        "cdCat02": "014",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000090651"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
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
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};
