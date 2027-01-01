import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nightSoilTreatmentPopulationRatioUntil2011: MetricConfig = {
  "isActive": true,
  "seriesEnd": {
    "lastYear": 2011,
    "reason": "社会・人口統計体系の「し尿処理人口比率（－2011）」は 2011 年までの定義の系列で、2011 年は 44 県しか値が無いため 2010 年までを載せる"
  },
  "key": "night-soil-treatment-population-ratio-until-2011",
  "title": "し尿処理人口比率の旧系列",
  "subtitle": "2011年までの定義",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010208",
    "cdCat01": "#H0540101",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1999,
    "to": 2011
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": []
  }
};
