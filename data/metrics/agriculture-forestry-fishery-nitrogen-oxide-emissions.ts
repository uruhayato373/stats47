import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const agricultureForestryFisheryNitrogenOxideEmissions: MetricConfig = {
  "key": "agriculture-forestry-fishery-nitrogen-oxide-emissions",
  "title": "農林漁業から出る窒素酸化物の量",
  "description": "農林漁業の工場や事業場の施設から1年度に排出された窒素酸化物の量。",
  "note": "ばい煙を出す施設がある工場・事業場を対象にした調査の集計で、自動車などの排出は含まない。",
  "unit": "千m3N",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003350915",
    "cdTab": "130",
    "cdCat01": "160",
    "displayName": "大気汚染物質排出量総合調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003350915"
  },
  "denominator": "none",
  "surveyId": "air-pollutant-emission-survey",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2011,
      2014
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
