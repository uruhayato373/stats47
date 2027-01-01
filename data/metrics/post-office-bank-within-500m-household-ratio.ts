import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const postOfficeBankWithin500mHouseholdRatio: MetricConfig = {
  "key": "post-office-bank-within-500m-household-ratio",
  "title": "郵便局・銀行まで500m未満の世帯の割合",
  "description": "主世帯のうち、住宅から最寄りの郵便局・銀行までの距離が500m未満の世帯の割合。住宅・土地統計調査の「世帯の型、最寄りの郵便局・銀行までの距離別主世帯数」から、500m未満の距離帯の合計を総数で割って求めた。",
  "note": "住宅・土地統計調査は標本調査で、市区と人口1万5千人以上の町村だけを集計する。推計値の丸めで割合が100%をわずかに超える自治体は順位から除く。2018年は、住宅以外の建物に住む世帯なども含む「普通世帯」の値。2013年以前は、人が住んでいる住宅の数から同じ区分で求めた値。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004025627",
    "cdTab": "13-2023",
    "cdCat01": "00",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": ["1", "2", "3"],
      "denominatorCodes": ["0"],
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004025627",
  },
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003407843",
        "cdTab": "13-2018",
        "cdCat01": "00",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1",
            "2",
            "3"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407843"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1998
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000081827",
        "cdCat01": "000",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "012",
            "013",
            "014"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000081827"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000084015",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "001",
            "002",
            "003"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000084015"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "statsDataId": "0003009975",
        "cdTab": "01",
        "cdCat02": "00",
        "cdCat03": "00",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "35",
            "36",
            "37"
          ],
          "denominatorCodes": [
            "34"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003009975"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003105914",
        "cdTab": "01",
        "cdCat01": "00001",
        "cdCat03": "00000",
        "cdCat04": "00000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "00001",
            "00002",
            "00003"
          ],
          "denominatorCodes": [
            "00000"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003105914"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004025627",
    "cdTab": "13-2023",
    "cdCat01": "00",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": ["1", "2", "3"],
      "denominatorCodes": ["0"],
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004025627",
  },
  "entities": [
    "city",
  ],
  "years": {
    "years": [
      1998,
      2003,
      2008,
      2013,
      2018,
      2023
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
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};
