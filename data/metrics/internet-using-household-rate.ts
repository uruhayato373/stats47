import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const internetUsingHouseholdRate: MetricConfig = {
  "key": "internet-using-household-rate",
  "title": "インターネットを利用した人がいる世帯の割合",
  "description": "通信利用動向調査で、過去1年間に世帯の少なくとも1人がインターネットを利用した世帯の割合。",
  "note": "標本調査。2016年の県ごとの回答は222〜473世帯で、差の小さい順位は入れ替わりうる。対象は世帯主が20歳以上の世帯。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003161442",
    "cdTab": "00100",
    "cdCat01": "110",
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003161442"
  },
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2016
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
