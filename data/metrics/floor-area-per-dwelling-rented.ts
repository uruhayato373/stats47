import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const floorAreaPerDwellingRented: MetricConfig = {
  "key": "floor-area-per-dwelling-rented",
  "title": "借家住宅の延べ面積",
  "description": "借家として居住する住宅について、1住宅当たりの延べ面積を都道府県別に示す。居住室のほか、玄関、台所、浴室、廊下、押入れなど住宅内の床面積を含む。",
  "note": "借家だけを集計した値で、持ち家を含む住宅全体の平均ではない。共同住宅の共用廊下・階段や、別棟の物置・車庫は延べ面積に含まれない。",
  "unit": "ｍ2",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010208",
    "cdCat01": "#H0210302",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "supplementalSources": [
    {
      "years": [
        1963
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000081136",
        "cdCat02": "015",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "yearOffset": -30
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000081136"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1968
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000081136",
        "cdCat02": "016",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "yearOffset": -25
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000081136"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1973
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000081136",
        "cdCat02": "017",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "yearOffset": -20
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000081136"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "citySource": {
    "kind": "estat",
    "statsDataId": "0000020208",
    "cdCat01": "H213020",
    "displayName": "社会・人口統計体系（市区町村データ・廃置分合処理済）",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "years": [
      1963,
      1968,
      1973,
      1978,
      1983,
      1988,
      1993,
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
  "subtitle": "1住宅当たり",
  "denominator": { "kind": "other", "per": 1, "counter": "住宅" },
};
