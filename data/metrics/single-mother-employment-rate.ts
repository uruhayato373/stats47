import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const singleMotherEmploymentRate: MetricConfig = {
  "key": "single-mother-employment-rate",
  "title": "母子世帯の母の就業割合",
  "description": "母子・父子世帯のうち母子世帯について、親の労働力状態が判明している世帯を分母とする就業者の割合。",
  "note": "国勢調査の常住地別で、調査した年の10月1日現在。未婚・死別・離別の母親と未婚の20歳未満の子供のみから成る一般世帯。その他の世帯員がいる世帯を含まない。就業者÷（就業者＋完全失業者＋非労働力人口）×100で、労働力状態不詳を分母から除く。就業構造基本調査の母子所得は子供18歳未満で定義が異なる。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450603",
    "cdTab": "2020_16",
    "cdCat01": "1",
    "cdCat02": "00",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "11"
      ],
      "denominatorCodes": [
        "11",
        "12",
        "2"
      ]
    },
    "displayName": "総務省「令和2年国勢調査」就業状態等基本集計 第31-3表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450603"
  },
  "supplementalSources": [
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033290",
        "cdCat01": "00700",
        "cdCat03": "000",
        "cdCat04": "001",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "002",
            "010",
            "011"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033290"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000034190",
        "cdCat01": "00700",
        "cdCat03": "000",
        "cdCat04": "001",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "002",
            "010",
            "011"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000034190"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003193760",
        "cdTab": "040",
        "cdCat01": "000",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00200"
          ],
          "denominatorCodes": [
            "00200",
            "00500",
            "00600"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003193760"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003052160",
        "cdTab": "660",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "00200"
          ],
          "denominatorCodes": [
            "00200",
            "00500",
            "00600"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003052160"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1990
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000031617",
        "cdCat01": "00700",
        "cdCat03": "000",
        "cdCat04": "001",
        "axisRatio": {
          "axis": "cat02",
          "denominatorCodes": [
            "002",
            "008",
            "009"
          ],
          "numeratorCodes": [
            "002"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000031617"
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
      1990,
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
    "decimalPlaces": 1
  },
  "isActive": true
};
