import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { EstatSource, MetricConfig } from "../../packages/data-configs/src/types";

/** 令和7年国勢調査 移動人口の男女・年齢等集計 (参考表: 不詳補完値)。県と市区町村が同じ表の area 軸にある。 */
const source: EstatSource = {
  "kind": "estat",
  "statsDataId": "0004069897",
  "cdTab": "2025_01",
  "cdCat01": "0",
  "cdCat02": "00",
  "axisRatio": {
    "axis": "cat03",
    "numeratorCodes": ["00212", "00213", "0022"],
    "denominatorCodes": ["001", "002"],
  },
  "displayName": "国勢調査",
  "url": "https://www.e-stat.go.jp/dbview?sid=0004069897",
};

export const movedInFromOtherMunicipality5yRatio: MetricConfig = {
  "key": "moved-in-from-other-municipality-5y-ratio",
  "title": "5年前に別の市区町村に住んでいた人の割合",
  "description": "5年前に他の市区町村か国外に住んでいた人が、人口に占める割合。都道府県の値は、同じ県内の別の市区町村から移った人も含む。",
  "note": "国勢調査（調査年の10月1日現在）の不詳補完値。居住期間などを答えなかった人を総務省が補って集計した参考表で、原数値から計算した割合とは異なる。小数1桁に丸めている。5歳未満は出生後に主に住んでいた場所で数える。5年の間に転出して戻った人は含まない。政令指定都市は市全体を1つの市区町村として数え、市内の区をまたぐ移動は含まない。2010年以前は、不詳を補う前の値。",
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
        "statsDataId": "0004033050",
        "cdCat01": "0",
        "cdCat02": "00",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00212",
            "00213",
            "0022"
          ],
          "denominatorCodes": [
            "001",
            "002"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004033050"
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
        "statsDataId": "0004019720",
        "cdCat02": "0",
        "cdCat03": "00",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "00212",
            "00213",
            "0022"
          ],
          "denominatorCodes": [
            "001",
            "002"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004019720"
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
        "statsDataId": "0003124350",
        "cdTab": "020",
        "cdCat02": "028",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "00060",
            "00070",
            "00080"
          ],
          "denominatorCodes": [
            "00020",
            "00030",
            "00080"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003124350"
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
