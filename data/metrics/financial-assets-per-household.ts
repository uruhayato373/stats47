import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const financialAssetsPerHousehold: MetricConfig = {
  "key": "financial-assets-per-household",
  "title": "金融資産残高",
  "subtitle": "総世帯・1世帯当たり",
  "description": "預貯金・有価証券・生命保険などの貯蓄現在高の、1世帯当たりの平均。負債は引いていない。",
  "note": "2004〜2024年に5年ごとに行われた調査（2014年までは全国消費実態調査）。単身を含む総世帯の平均で、資産の多い世帯が平均を引き上げるため、ふつうの世帯の額とは違う。",
  "unit": "千円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004062105",
    "cdTab": "04-2024",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "0",
    "cdCat04": "21",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004062105"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2004,
    "to": 2024
  },
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "national-household-survey",
  "denominator": {
    "kind": "household",
    "per": 1
  },
  "isActive": true
};
