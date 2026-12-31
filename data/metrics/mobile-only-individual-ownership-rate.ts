import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mobileOnlyIndividualOwnershipRate: MetricConfig = {
  "key": "mobile-only-individual-ownership-rate",
  "title": "パソコンを持たず携帯端末だけを持つ人の割合",
  "description": "通信利用動向調査で、保有する情報通信機器が携帯電話・スマートフォン・タブレットなどのモバイル端末だけの人の割合。",
  "note": "標本調査。2015年の県ごとの回答は372〜1000人で、差の小さい順位は入れ替わりうる。対象は世帯主が20歳以上の世帯にいる6歳以上で、保有機器の設問に回答した人。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003162450",
    "cdTab": "00100",
    "cdCat01": "120",
    "areaAxis": {
      "axis": "cat04",
      "scheme": "name"
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003162450"
  },
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat の県別の表で、この項目の値があるのは2015年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2015
  },
  "yearFormat": "calendar",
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
  "isActive": true
};
