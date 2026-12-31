import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const integratedChildcareCenterCooks: MetricConfig = {
  "key": "integrated-childcare-center-cooks",
  "title": "認定こども園の調理員の数",
  "subtitle": "幼保連携型",
  "description": "幼保連携型認定こども園（国公私立）で働く本務の調理員の数。",
  "note": "幼保連携型認定こども園が対象で、幼稚園型や保育所型などの認定こども園は含まない。園の数が県の移行状況で大きく違う。給食を外部に委託する園では少なくなる。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003204962",
    "cdCat01": "0000000010",
    "cdCat02": "0000058000",
    "cdCat03": "00000",
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003204962"
  },
  "denominator": "none",
  "surveyId": "school-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003144063",
        "cdCat04": "0000000010",
        "cdCat03": "0000058000",
        "cdCat01": "00000",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003144063"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースの2017年度の県別の表は公立だけで、国公私立の合計が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2016
  },
  "yearFormat": "fiscal",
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
