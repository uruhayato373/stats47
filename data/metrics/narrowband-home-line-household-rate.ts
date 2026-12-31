import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const narrowbandHomeLineHouseholdRate: MetricConfig = {
  "key": "narrowband-home-line-household-rate",
  "title": "自宅のネット回線に低速回線（ダイヤルアップなど）を使う世帯の割合",
  "description": "通信利用動向調査で、自宅のパソコンなどからインターネットに接続する回線にナローバンド（ダイヤルアップやISDNなどの低速回線）を使っている世帯の割合。複数回答。",
  "note": "標本調査。2012年の県ごとの回答は173〜395世帯で、差の小さい順位は入れ替わりうる。分母は過去1年間に自宅でパソコンなどからインターネットを利用したことがある世帯。全世帯に占める割合ではない。2013年以降は区分が変わり水準が大きく違うため含めない。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003161388",
    "cdTab": "00100",
    "cdCat01": "110",
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003161388"
  },
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "seriesEnd": {
    "lastYear": 2012,
    "reason": "通信利用動向調査の回線の区分が2013年から変わり、同じ定義の値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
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
