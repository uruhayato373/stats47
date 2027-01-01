import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const valueAddedPerWorkerLivingAmusementCensus: MetricConfig = {
  "key": "value-added-per-worker-living-amusement-census",
  "title": "生活関連サービス業・娯楽業の働く人1人当たりの付加価値額",
  "description": "経済センサス‐活動調査で、生活関連サービス業・娯楽業の民営事業所の純付加価値額を事業従事者の数で割った額。",
  "note": "付加価値額は売上高から費用を引き、給与と税を足した額で、調査の前の年の1年間の額。企業全体の付加価値を事業所に割り振って推計する。",
  "unit": "万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004006340",
    "cdTab": "160-2021",
    "cdCat01": "N",
    "cdCat02": "0",
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004006340"
  },
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218722",
        "cdCat01": "000",
        "cdCat02": "15750",
        "cdTab": "931",
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218722"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003090069",
        "cdCat01": "000",
        "cdCat02": "18080",
        "cdTab": "931",
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090069"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "economic-census-activity",
  "entities": ["prefecture", "city"],
  "years": {
    "years": [
      2012,
      2016,
      2021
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
