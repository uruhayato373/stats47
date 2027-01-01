import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const designatedCitrusMutualAidPayoutAmount: MetricConfig = {
  "key": "designated-citrus-mutual-aid-payout-amount",
  "title": "いよかん・はっさくなどのかんきつの果樹共済で支払われた共済金",
  "description": "いよかん・はっさくなどのかんきつの被害に対して支払われた収穫共済の共済金の総額。",
  "note": "加入する農家がある県だけの値。果樹共済の収穫共済（果実の収穫量の減少に共済金を支払う農業の公的な保険）の集計。産年（収穫の年）ごとの値。",
  "unit": "万円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003364043",
    "cdCat01": "300",
    "cdCat02": "140",
    "cdCat03": "100",
    "valueScale": 0.0001,
    "displayName": "果樹共済統計表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003364043"
  },
  "denominator": "none",
  "surveyId": "fruit-tree-mutual-aid-statistics",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003364043",
        "cdCat01": "300",
        "cdCat02": "140",
        "cdCat03": "100",
        "displayName": "果樹共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003364043"
      },
      "valueScale": 0.0001,
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003364043",
        "cdCat01": "300",
        "cdCat02": "140",
        "cdCat03": "100",
        "displayName": "果樹共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003364043"
      },
      "valueScale": 0.0001,
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003364043",
        "cdCat01": "300",
        "cdCat02": "140",
        "cdCat03": "100",
        "displayName": "果樹共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003364043"
      },
      "valueScale": 0.0001,
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003364043",
        "cdCat01": "300",
        "cdCat02": "140",
        "cdCat03": "100",
        "displayName": "果樹共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003364043"
      },
      "valueScale": 0.0001,
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2013,
      2014,
      2015,
      2016,
      2017
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
