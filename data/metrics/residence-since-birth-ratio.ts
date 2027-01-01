import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { EstatSource, MetricConfig } from "../../packages/data-configs/src/types";

/** 令和7年国勢調査 移動人口の男女・年齢等集計 (参考表: 不詳補完値)。県と市区町村が同じ表の area 軸にある。 */
const source: EstatSource = {
  "kind": "estat",
  "statsDataId": "0004069907",
  "cdTab": "2025_01",
  "cdCat01": "0",
  "cdCat02": "0",
  "cdCat03": "00",
  "axisRatio": {
    "axis": "cat04",
    "numeratorCodes": ["1"],
    "denominatorCodes": ["1", "2", "3", "4", "5", "6"],
  },
  "displayName": "国勢調査",
  "url": "https://www.e-stat.go.jp/dbview?sid=0004069907",
};

export const residenceSinceBirthRatio: MetricConfig = {
  "key": "residence-since-birth-ratio",
  "title": "生まれたときから同じ場所に住む人の割合",
  "description": "今の住所に生まれたときから住み続けている人が、人口に占める割合。",
  "note": "国勢調査（調査年の10月1日現在）の不詳補完値。居住期間などを答えなかった人を総務省が補って集計した参考表で、原数値から計算した割合とは異なる。小数1桁に丸めている。2000年以前は、不詳を補う前の値。",
  "unit": "％",
  "category": "population",
  "source": source,
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004033060",
        "cdCat01": "0",
        "cdCat02": "0",
        "cdCat03": "00",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "1"
          ],
          "denominatorCodes": [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004033060"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003193180",
        "cdTab": "020",
        "cdCat01": "00710",
        "cdCat03": "0000",
        "cdCat04": "0000",
        "cdCat05": "0000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "0010"
          ],
          "denominatorCodes": [
            "0010",
            "0020",
            "0030",
            "0040",
            "0050",
            "0060"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003193180"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003033037",
        "cdTab": "020",
        "cdCat01": "000",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "001"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004",
            "005",
            "006"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003033037"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003388166",
        "cdTab": "020",
        "cdCat01": "100",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "110"
          ],
          "denominatorCodes": [
            "110",
            "130",
            "140",
            "150",
            "160",
            "170"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003388166"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "citySource": source,
  "surveyId": "census",
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "years": [
      2000,
      2010,
      2015,
      2020,
      2025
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
