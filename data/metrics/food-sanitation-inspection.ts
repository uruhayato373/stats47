import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foodSanitationInspection: MetricConfig = {
  "key": "food-sanitation-inspection",
  "title": "食品収去試験数（都道府県別）",
  "unit": "点",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004026844",
    "cdTab": "1300",
    "displayName": "食品収去試験数（都道府県別）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004026844",
  },
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004066860",
        "cdTab": "1300",
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004066860"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048025",
        "cdTab": "1300",
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048025"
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
    "decimalPlaces": 1,
  },
  "isActive": true,
};
