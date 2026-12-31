import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pearMutualAidPayoutAmount: MetricConfig = {
  "key": "pear-mutual-aid-payout-amount",
  "title": "なしの果樹共済で支払われた共済金",
  "description": "なしの被害に対して支払われた収穫共済の共済金の総額。",
  "note": "なしの共済を扱う県だけの値。果樹共済の収穫共済（果実の収穫量の減少に共済金を支払う農業の公的な保険）の集計。産年（収穫の年）ごとの値。",
  "unit": "億円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003364043",
    "valueScale": 1e-8,
    "cdCat01": "300",
    "cdCat02": "170",
    "cdCat03": "100",
    "displayName": "果樹共済統計表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003364043"
  },
  "denominator": "none",
  "surveyId": "fruit-tree-mutual-aid-statistics",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "2018年産の県別の表は果樹の種類と県を組み合わせた行になっていて取り込まず、2019年産以降の県別の表は公表されていない。"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2017
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
