import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const wirelessLanEncryptionHouseholdRate: MetricConfig = {
  "key": "wireless-lan-encryption-household-rate",
  "title": "無線LANに暗号化を設定している世帯の割合",
  "description": "通信利用動向調査で、無線LAN利用の際の情報セキュリティ対策で「アクセスポイントと端末に適切な暗号化方式を設定している」と答えた世帯の割合。",
  "note": "標本調査。2012年の県ごとの回答は90〜242世帯で、差の小さい順位は入れ替わりうる。分母は無線LANを利用している世帯。複数回答。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003161618",
    "cdTab": "00100",
    "cdCat01": "120",
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003161618"
  },
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "seriesEnd": {
    "lastYear": 2012,
    "reason": "e-Stat の県別の表で、この項目の値があるのは2012年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2012,
    "to": 2012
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
