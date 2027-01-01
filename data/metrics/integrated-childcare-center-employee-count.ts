import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const integratedChildcareCenterEmployeeCount: MetricConfig = {
  "key": "integrated-childcare-center-employee-count",
  "title": "幼保連携型認定こども園（公立を除く）で働く人の数",
  "description": "産業小分類「幼保連携型認定こども園」の民営事業所で働く人の数。",
  "note": "民営の事業所だけを数え、市町村や都道府県が営む公立の学校は含まない。2024年は雇用者のいない個人経営の事業所を含まず、2021年までは含むので、前後をそのまま比べられない。働いている場所の都道府県で数える。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0004040102",
    "cdCat01": "819",
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004040102"
  },
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218645",
        "cdTab": "833",
        "cdCat03": "16960",
        "cdCat01": "000",
        "cdCat02": "000",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218645"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture",
        "city"
      ]
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004005689",
        "cdTab": "113-2021",
        "cdCat01": "819",
        "cdCat02": "1",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004005689"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture",
        "city"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "entities": ["prefecture", "city"],
  "years": {
    "years": [
      2016,
      2021,
      2024
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
