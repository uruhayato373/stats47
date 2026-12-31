import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dustScreeningMachineCount: MetricConfig = {
  "key": "dust-screening-machine-count",
  "title": "粉じんを出すふるいの数",
  "description": "大気汚染防止法で届け出られた、鉱物や土石を選り分けるふるいの数。",
  "note": "大気汚染防止法の届出に基づく数で、電気事業法などの対象施設は含まない。",
  "unit": "件",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003362886",
    "cdCat02": "230",
    "cdCat01": "150",
    "displayName": "大気汚染防止法施行状況",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003362886"
  },
  "denominator": "none",
  "surveyId": "air-pollution-control-law-status",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2016
  },
  "yearFormat": "fiscal",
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
