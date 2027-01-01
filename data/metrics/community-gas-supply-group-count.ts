import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const communityGasSupplyGroupCount: MetricConfig = {
  "key": "community-gas-supply-group-count",
  "title": "簡易ガスを供給する団地などの数",
  "description": "簡易ガス事業が導管でガスを送っている区域（供給地点群）の数。",
  "note": "簡易ガスは、ボンベなどにためたLPガスを団地などの区域に導管で送る事業。",
  "unit": "地点群",
  "category": "energy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003225543",
    "cdCat01": "10",
    "displayName": "ガス事業生産動態統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003225543"
  },
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003225540",
        "cdCat01": "10",
        "displayName": "ガス事業生産動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003225540"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "gas-business-production-survey",
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "e-Stat のデータベースに、ガス事業生産動態統計調査の簡易ガスの2018年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2005,
    "to": 2018
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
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
        "unit": "地点群/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
