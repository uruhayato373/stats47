import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const volunteerFireCorpsBranchCount: MetricConfig = {
  "isActive": true,
  "key": "volunteer-fire-corps-branch-count",
  "title": "消防分団数",
  "description": "消防団の下に置かれた分団の数。毎年4月1日現在。",
  "note": "2011年度の岩手県・宮城県・福島県と2012年度の宮城県女川町は、東日本大震災の影響で過去の年の数値を使っている。",
  "unit": "団",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010111",
    "cdCat01": "K110402",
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "団/10万人",
        "decimalPlaces": 1
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "団/100km²",
        "decimalPlaces": 2
      }
    ]
  }
};
