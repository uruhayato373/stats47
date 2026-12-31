import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const carrierSecurityServiceUserRate: MetricConfig = {
  "key": "carrier-security-service-user-rate",
  "title": "携帯会社などのセキュリティサービスに入る人の割合",
  "description": "通信利用動向調査で、行っているセキュリティ対策に「携帯電話会社などが提供するセキュリティサービスに加入している」を挙げた人の割合。",
  "note": "標本調査。2015年の県ごとの回答は110〜363人で、差の小さい順位は入れ替わりうる。分母はスマートフォンやタブレットでセキュリティ対策をしている人。複数回答。2012年は無回答が多いため含めない。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003162692",
    "cdTab": "00100",
    "cdCat01": "120",
    "areaAxis": {
      "axis": "cat04",
      "scheme": "name"
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003162692"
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
