import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const crimePreventionVolunteerGroupCount: MetricConfig = {
  "isActive": true,
  "surveyScope": "not-applicable",
  "surveyScopeReason": "警察庁が都道府県警察の把握する防犯ボランティア団体を集計した行政業務の資料で、統計調査を原典としないため",
  "key": "crime-prevention-volunteer-group-count",
  "title": "防犯ボランティア団体数",
  "description": "見回りや通学路の見守りなど、地域の防犯活動を続ける住民の団体の数。",
  "note": "警察庁の集計。各年12月末の数。月1回以上活動し、構成員が5人以上いる団体を数える。",
  "unit": "団体",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010111",
    "cdCat01": "K8101",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": "all",
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
        "unit": "団体/10万人",
        "decimalPlaces": 1
      }
    ]
  }
};
