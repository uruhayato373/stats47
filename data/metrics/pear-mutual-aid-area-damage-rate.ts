import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pearMutualAidAreaDamageRate: MetricConfig = {
  "key": "pear-mutual-aid-area-damage-rate",
  "title": "なしの果樹共済で共済金の対象になった面積の割合",
  "description": "なしの果樹共済に加入している面積のうち、共済金の支払い対象になった面積の割合。",
  "note": "なしの共済を扱う県だけの値。果樹共済の収穫共済（果実の収穫量の減少に共済金を支払う農業の公的な保険）の集計。産年（収穫の年）ごとの値。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003364043",
    "cdCat01": "370",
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
