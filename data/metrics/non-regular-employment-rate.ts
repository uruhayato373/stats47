import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nonRegularEmploymentRate: MetricConfig = {
  "key": "non-regular-employment-rate",
  "title": "非正規雇用率",
  "unit": "%",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008452",
    "cdCat01": "0",
    "cdCat02": "00",
    "cdCat03": "0",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": ["322"],
      "denominatorCodes": ["321", "322"],
    },
  },
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003222919",
        "cdTab": "001-2017",
        "cdCat01": "0",
        "cdCat02": "0",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "322"
          ],
          "denominatorCodes": [
            "321",
            "322"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222919"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003090150",
        "cdTab": "021",
        "cdCat01": "000",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "015"
          ],
          "denominatorCodes": [
            "014",
            "015"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090150"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2002
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141714",
        "cdCat01": "000",
        "cdCat02": "515",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "006",
            "007",
            "008",
            "009",
            "010"
          ],
          "denominatorCodes": [
            "005",
            "006",
            "007",
            "008",
            "009",
            "010"
          ]
        },
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141714"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1997
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141099",
        "cdCat01": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "015",
            "016",
            "019",
            "018",
            "020"
          ],
          "denominatorCodes": [
            "014",
            "015",
            "016",
            "019",
            "018",
            "020"
          ]
        },
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141099"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003005041",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdTab": "001",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "015",
            "016",
            "017",
            "018",
            "019",
            "020"
          ],
          "denominatorCodes": [
            "014",
            "015",
            "016",
            "017",
            "018",
            "019",
            "020"
          ]
        },
        "url": "https://www.e-stat.go.jp/dbview?sid=0003005041"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
  ],
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "years": {
    "years": [
      1997,
      2002,
      2007,
      2012,
      2017,
      2022
    ]
  },
  "yearFormat": "calendar",
  "calculation": {
    // 取り込み時に axisRatio で確定するので実行時計算ではない。
    // 旧: formula "cat04_322 / (cat04_321 + cat04_322)" (自由文字列・実行されない)
    "isCalculated": false,
  },
  "isActive": true,
};
