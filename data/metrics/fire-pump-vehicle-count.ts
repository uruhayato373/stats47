import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const firePumpVehicleCount: MetricConfig = {
  "isActive": true,
  "seriesEnd": { "lastYear": 2022, "reason": "社会・人口統計体系が収集を中止し、収録は 2022 年度までとなった" },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "消防庁が消防機関の現況報告を集計した行政業務報告で、統計調査を原典としないため",
  "key": "fire-pump-vehicle-count",
  "title": "消防ポンプ自動車等現有数",
  "subtitle": "総数",
  "description": "消防本部・消防署と消防団が持つ、使用可能な消防ポンプ自動車、はしご車、化学消防車、小型動力ポンプ、消防艇、ヘリコプターなどを合計した数。毎年4月1日現在。",
  "note": "2011年度の岩手県・宮城県・福島県と2012年度の宮城県女川町は、東日本大震災の影響で過去の年の数値を使っている。",
  "unit": "台",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010111",
    "cdCat01": "K1106",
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
        "unit": "台/10万人",
        "decimalPlaces": 1
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "台/100km²",
        "decimalPlaces": 2
      }
    ]
  }
};
