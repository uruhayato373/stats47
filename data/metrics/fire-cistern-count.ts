import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fireCisternCount: MetricConfig = {
  "isActive": true,
  "seriesEnd": { "lastYear": 2022, "reason": "社会・人口統計体系が収集を中止し、収録は 2022 年度までとなった" },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "消防庁が消防機関の現況報告を集計した行政業務報告で、統計調査を原典としないため",
  "key": "fire-cistern-count",
  "title": "防火水槽数",
  "description": "消防水利のうち防火水槽の数。毎年4月1日現在。",
  "note": "2011年度の岩手県・宮城県・福島県と2012年度の宮城県女川町は、東日本大震災の影響で過去の年の数値を使っている。",
  "unit": "所",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010111",
    "cdCat01": "K1109",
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
        "unit": "所/10万人",
        "decimalPlaces": 1
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "所/100km²",
        "decimalPlaces": 2
      }
    ]
  }
};
