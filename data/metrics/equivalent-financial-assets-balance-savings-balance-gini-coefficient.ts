import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const equivalentFinancialAssetsBalanceSavingsBalanceGiniCoefficient: MetricConfig = {
  "isActive": true,
  "key": "equivalent-financial-assets-balance-savings-balance-gini-coefficient",
  "title": "等価金融資産残高",
  "subtitle": "貯蓄現在高・のジニ係数",
  "unit": "指数",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010112",
    "cdCat01": "L7502",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": "all",
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 3
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": []
  }
};
