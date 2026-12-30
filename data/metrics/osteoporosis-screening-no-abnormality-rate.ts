import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const osteoporosisScreeningNoAbnormalityRate: MetricConfig = {
  "key": "osteoporosis-screening-no-abnormality-rate",
  "title": "女性の骨粗しょう症検診で異常なしだった人の割合",
  "description": "市区町村が実施した骨粗鬆症検診の女性の受診者のうち、異常を認めなかった人の割合。",
  "note": "2022年度の集計。市区町村が健康増進事業として行う女性向けの検診（40〜70歳の5歳刻みが対象）の集計で、職場や医療機関で個別に受けた検査は含まない。高知県は表に計数がないため含まない。受診者が少ない県は割合が大きく動きやすい。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004064885",
    "cdTab": "400",
    "cdCat02": "020",
    "cdCat03": "000000",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "150"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "地域保健・健康増進事業報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004064885"
  },
  "denominator": "none",
  "surveyId": "regional-health-promotion-report",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
