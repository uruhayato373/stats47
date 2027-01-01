import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const vegetationNearNaturalSecondaryForestShare: MetricConfig = {
  "key": "vegetation-near-natural-secondary-forest-share",
  "title": "自然林に近い二次林の割合",
  "subtitle": "植生自然度8",
  "description": "植生を調べた土地のうち、ブナ・ミズナラの再生林など、自然の植生に近い二次林が占める割合。",
  "note": "環境省の自然環境保全基礎調査（植生調査）による1988年度と1997年度の値。植生自然度は、植生が人の影響をどのくらい受けているかを10段階に分けたもの。",
  "unit": "％",
  "category": "landweather",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010102",
    "cdCat01": "B3108",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "seriesEnd": {
    "lastYear": 1997,
    "reason": "社会・人口統計体系の収録が1997年で終わっている"
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "years": [1988, 1997]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};
