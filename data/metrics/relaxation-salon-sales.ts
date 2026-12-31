import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const relaxationSalonSales: MetricConfig = {
  "key": "relaxation-salon-sales",
  "title": "リラクゼーション・もみほぐしの店の年間売上高",
  "description": "経済センサス‐活動調査で、主な事業が「リラクゼーション業(手技を用いるもの)」の民営事業所の年間の売上（収入）金額の合計。",
  "note": "サービスの事業収入を調べた民営事業所が対象で、主な事業がこの業種の事業所を数える。全産業の集計より事業所数は少し少ない。売上金額は調査の前の年の1年間の額。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003215421",
    "cdTab": "813",
    "cdCat01": "0000",
    "cdCat02": "15970",
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003215421"
  },
  "denominator": "none",
  "surveyId": "economic-census-activity",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに、この業種（細分類）の2016年より後の経済センサス‐活動調査の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
    "to": 2016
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
