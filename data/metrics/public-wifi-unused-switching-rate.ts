import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicWifiUnusedSwitchingRate: MetricConfig = {
  "key": "public-wifi-unused-switching-rate",
  "title": "切り替えが面倒で公衆無線LANを使わない人の割合",
  "description": "通信利用動向調査で、公衆無線LANを利用しない理由に「携帯電話回線と切り替えて使うのが面倒」を挙げた人の割合。",
  "note": "標本調査。2015年の県ごとの回答は101〜314人で、差の小さい順位は入れ替わりうる。分母は家庭外で公衆無線LANを利用していない人。複数回答。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003162557",
    "cdTab": "00100",
    "cdCat01": "140",
    "areaAxis": {
      "axis": "cat04",
      "scheme": "name"
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003162557"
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
    "from": 2014,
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
