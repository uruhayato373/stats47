import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const smartphoneUsageStudents: MetricConfig = {
  "key": "smartphone-usage-students",
  "title": "在学者（10歳以上）の学業総平均時間（週全体・スマホ使用者・総数）",
  "unit": "分",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003457319",
    "cdCat03": "0",
    "cdCat04": "0",
    "cdCat05": "06",
    "cdCat01": "1",
    "cdCat02": "0",
    "displayName": "在学者（10歳以上）の学業総平均時間（週全体・スマホ使用者・総数）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003457319",
  },
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003198741",
        "cdCat03": "0",
        "cdCat04": "0",
        "cdCat06": "H0706",
        "cdCat01": "1",
        "cdCat05": "0",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "在学者（10歳以上）の学業総平均時間（週全体・スマホ使用者・総数）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003198741"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
  ],
  "years": {
    "years": [
      2016,
      2021
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "isActive": true,
};
