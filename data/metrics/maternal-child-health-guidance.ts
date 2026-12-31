import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const maternalChildHealthGuidance: MetricConfig = {
  "key": "maternal-child-health-guidance",
  "title": "妊産婦・乳幼児保健指導延人員（都道府県別）",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004027833",
    "cdTab": "180",
    "axisSum": {
      "axis": "cat03",
      "codes": ["120", "130", "170", "230", "300"],
    },
    "cdCat01": "100",
    "cdCat02": "100",
    "displayName": "妊産婦・乳幼児保健指導延人員（都道府県別・2020年度）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004027833",
  },
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004045056",
        "cdTab": "180",
        "cdCat01": "100",
        "cdCat02": "100",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "120",
            "130",
            "170",
            "230",
            "300"
          ]
        },
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004045056"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004065594",
        "cdTab": "180",
        "cdCat01": "100",
        "cdCat02": "100",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "120",
            "130",
            "170",
            "230",
            "300"
          ]
        },
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004065594"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 2020,
    "to": 2022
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
    "decimalPlaces": 0,
  },
  "isActive": true,
};
