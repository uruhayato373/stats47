import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fireServiceOfficers: MetricConfig = {
  "isActive": true,
  "seriesEnd": { "lastYear": 2022, "reason": "社会・人口統計体系が収集を中止し、収録は 2022 年度までとなった" },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "消防庁が消防機関の現況報告を集計した行政業務報告で、統計調査を原典としないため",
  "key": "fire-service-officers",
  "title": "消防吏員数",
  "subtitle": "総数",
  "description": "消防本部と消防署で主に消防活動に従事する消防吏員の数。事務などのその他の職員は含まない。毎年4月1日現在。",
  "note": "2011年度の岩手県・宮城県・福島県と2012年度の宮城県女川町は、東日本大震災の影響で過去の年の数値を使っている。",
  "unit": "人",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010111",
    "cdCat01": "K1103",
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "人/100km²",
        "decimalPlaces": 2
      }
    ]
  }
};
