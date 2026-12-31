import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nightSoilCollectionSales: MetricConfig = {
  "key": "night-soil-collection-sales",
  "title": "し尿の収集運搬業者の年間売上高",
  "description": "経済センサス‐活動調査で、主な事業が「し尿収集運搬業」の民営事業所の年間の売上（収入）金額の合計。",
  "note": "サービスの事業収入を調べた民営事業所が対象で、主な事業がこの業種の事業所を数える。全産業の集計より事業所数は少し少ない。売上金額は調査の前の年の1年間の額。",
  "unit": "百万円",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003215421",
    "cdTab": "813",
    "cdCat01": "0000",
    "cdCat02": "18670",
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003215421"
  },
  "denominator": "none",
  "surveyId": "economic-census-activity",
  "supplementalSources": [
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094837",
        "cdTab": "813",
        "cdCat01": "20840",
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094837"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに、この業種（細分類）の2016年より後の経済センサス‐活動調査の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2012,
      2016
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
