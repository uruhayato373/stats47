import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const designatedDifficultDisease: MetricConfig = {
  "key": "designated-difficult-disease",
  "title": "指定難病受給者証所持者数（都道府県別・疾患総数）",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066916",
    "cdCat01": "100",
    "displayName": "指定難病受給者証所持者数（都道府県別・疾患総数）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066916",
  },
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004026904",
        "cdCat01": "100",
        "cdTab": "1480",
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004026904"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048079",
        "cdCat01": "100",
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048079"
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
