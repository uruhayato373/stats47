import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const kidneyBeanHarvestVolume: MetricConfig = {
  "key": "kidney-bean-harvest-volume",
  "title": "いんげん豆の収穫量",
  "subtitle": "2024年産",
  "description": "1年間に収穫されたいんげん（乾燥させた豆）の重さ。若いさやを食べるさやいんげんは含まない。",
  "note": "農林水産省「作物統計調査」の2024年産。全国の都道府県を調べる年は限られ、他の年は主な産地だけの調査になる。収穫がない埼玉・千葉・東京・神奈川・静岡・三重・滋賀・京都・大阪・兵庫・奈良・和歌山・鳥取・山口・福岡・佐賀・長崎・熊本・大分・宮崎・鹿児島・沖縄は、順位に含まない。0は1tに満たない量。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004046421",
    "cdCat02": "1013",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004046421"
  },
  "supplementalSources": [
    {
      "years": [
        1948,
        1949,
        1950,
        1951,
        1952,
        1953,
        1954,
        1955,
        1956,
        1957,
        1958,
        1959,
        1960,
        1961,
        1962,
        1963,
        1964,
        1965,
        1966,
        1967,
        1968,
        1982,
        1985,
        1988,
        1991,
        1995,
        1998,
        2001,
        2003,
        2006,
        2009,
        2012,
        2015,
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002000378",
        "cdCat02": "1003",
        "areaTables": "crop-harvest-kidney-bean",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002000378"
      },
      "reason": "県ごとに分かれた累年の表から、主出典の表に無い年を補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "crop-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1948,
      1949,
      1950,
      1951,
      1952,
      1953,
      1954,
      1955,
      1956,
      1957,
      1958,
      1959,
      1960,
      1961,
      1962,
      1963,
      1964,
      1965,
      1966,
      1967,
      1968,
      1982,
      1985,
      1988,
      1991,
      1995,
      1998,
      2001,
      2003,
      2006,
      2009,
      2012,
      2015,
      2018,
      2024
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
