import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fruitTreeMutualAidPayoutAmount: MetricConfig = {
  "key": "fruit-tree-mutual-aid-payout-amount",
  "title": "果樹共済で支払われた共済金",
  "description": "果樹の被害に対して支払われた収穫共済の共済金の総額。",
  "note": "うんしゅうみかん、りんご、ぶどう、なしなど共済の対象の果樹の合計。果樹共済の収穫共済（果実の収穫量の減少に共済金を支払う農業の公的な保険）の集計。産年（収穫の年）ごとの値。",
  "unit": "億円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003364042",
    "valueScale": 1e-8,
    "cdCat01": "300",
    "displayName": "果樹共済統計表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003364042"
  },
  "denominator": "none",
  "surveyId": "fruit-tree-mutual-aid-statistics",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "全ての果樹を合わせた県別の表は2014年産までで、その後の県別の表は果樹の種類ごとに分かれている。"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2014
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
