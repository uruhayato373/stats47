import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const greenhouseGasCalculatedEmissionsShare: MetricConfig = {
  "isActive": true,
  "surveyScope": "not-applicable",
  "surveyScopeReason": "環境省が法に基づく事業者の報告を集計した制度の記録で、統計調査を原典としないため",
  "key": "greenhouse-gas-calculated-emissions-share",
  "title": "温室効果ガス算定排出量",
  "subtitle": "全国に占める割合",
  "unit": "％",
  "note": "都道府県の温室効果ガス算定排出量が全国の合計に占める割合 (47 都道府県の合計は約 100%)",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010111",
    "cdCat01": "K6108",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": "all",
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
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
