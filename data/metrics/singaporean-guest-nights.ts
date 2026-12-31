import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const singaporeanGuestNights: MetricConfig = {
  "key": "singaporean-guest-nights",
  "title": "シンガポールからの延べ宿泊者数",
  "description": "国籍・出身地がシンガポールの外国人の延べ宿泊者数。",
  "note": "従業者数10人以上の宿泊施設だけの値。延べ宿泊者数は、1人が2泊すると2と数える。",
  "unit": "人泊",
  "category": "tourism",
  "source": {
    "kind": "estat",
    "statsDataId": "0003317699",
    "cdCat01": "99210",
    "timeScope": "annual",
    "displayName": "宿泊旅行統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003317699"
  },
  "denominator": "none",
  "surveyId": "accommodation-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに、この区分の2016年より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2016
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
    "isCalculated": false
  },
  "isActive": true
};
