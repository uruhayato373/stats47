import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const noIctDeviceUseIndividualRate: MetricConfig = {
  "key": "no-ict-device-use-individual-rate",
  "title": "パソコンも携帯電話も使っていない人の割合",
  "description": "通信利用動向調査で、過去1年間にパソコンや携帯電話などの情報通信機器をどれも利用していない人の割合。",
  "note": "標本調査。2010年の県ごとの回答は731〜1924人で、差の小さい順位は入れ替わりうる。対象は世帯主が20歳以上の世帯にいる6歳以上。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003163180",
    "cdTab": "00100",
    "cdCat01": "400",
    "areaAxis": {
      "axis": "cat04",
      "scheme": "name"
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003163180"
  },
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "seriesEnd": {
    "lastYear": 2010,
    "reason": "e-Stat の県別の表で、この項目の値があるのは2010年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2010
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
