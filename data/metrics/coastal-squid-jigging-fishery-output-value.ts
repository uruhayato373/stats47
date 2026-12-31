import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const coastalSquidJiggingFisheryOutputValue: MetricConfig = {
  "key": "coastal-squid-jigging-fishery-output-value",
  "title": "沿岸いか釣の漁業産出額",
  "description": "沿岸のいか釣による水産物の1年間の産出額。",
  "note": "海面漁業の漁業種類ごとの産出額。海のない県は含まない。",
  "unit": "百万円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003235408",
    "cdTab": "10",
    "cdCat01": "420",
    "displayName": "漁業産出額",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003235408"
  },
  "denominator": "none",
  "surveyId": "fishery-output-statistics",
  "seriesEnd": {
    "lastYear": 2006,
    "reason": "e-Stat のデータベースに2006年より後の漁業種類別の産出額の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2006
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
