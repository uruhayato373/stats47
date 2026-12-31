import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const populationAged6574Ratio: MetricConfig = {
  "key": "population-aged-65-74-ratio",
  "title": "総人口に占める65〜74歳の割合",
  "description": "総人口に占める65歳から74歳の人の割合。",
  "note": "各年10月1日現在の総人口（外国人を含む）。国勢調査の結果に合わせて補正した推計を含む。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021111",
    "cdTab": "009",
    "cdCat01": "000",
    "cdCat02": "001",
    "cdCat03": "006",
    "displayName": "人口推計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021111"
  },
  "denominator": "none",
  "surveyId": "population-estimates",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
    "to": 2020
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
