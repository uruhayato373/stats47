import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const currentLifeInsuranceBalanceRatioMultiPersonHouseholds: MetricConfig = {
  "key": "current-life-insurance-balance-ratio-multi-person-households",
  "title": "生命保険現在高割合",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010212",
    "cdCat01": "#L07213",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "supplementalSources": [
    {
      "years": [2024],
      "source": {
        "kind": "estat",
        "statsDataId": "0004056021",
        "cdTab": "04-2024",
        "cdCat01": "1",
        "cdCat02": "0",
        "cdCat03": "0",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "212"
          ],
          "denominatorCodes": [
            "21"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004056021"
      },
      "reason": "主出典にまだ無い年を、元の調査の同じ項目の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": [
    "prefecture",
  ],
  "years": {"years": [2019, 2024]},
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
