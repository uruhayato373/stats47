import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fictitiousBillingEmailHouseholdRate: MetricConfig = {
  "key": "fictitious-billing-email-household-rate",
  "title": "架空請求の迷惑メールを受け取った世帯の割合",
  "description": "通信利用動向調査で、インターネットの利用で架空請求の迷惑メールを受信した世帯の割合。",
  "note": "標本調査。2014年の県ごとの回答は142〜349世帯で、差の小さい順位は入れ替わりうる。分母はインターネットを利用した人がいる世帯。全世帯に占める割合ではない。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003161390",
    "cdTab": "00100",
    "cdCat09": "100",
    "cdCat01": "180",
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003161390"
  },
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat の県別の表で、この項目の値があるのは2014年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2014
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
