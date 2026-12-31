import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const spamEmailReceivedHouseholdRate: MetricConfig = {
  "key": "spam-email-received-household-rate",
  "title": "迷惑メールを受け取った世帯の割合",
  "description": "通信利用動向調査で、インターネットの利用で迷惑メールや架空請求メールを受信した世帯の割合。",
  "note": "標本調査。2015年の県ごとの回答は124〜337世帯で、差の小さい順位は入れ替わりうる。分母はインターネットを利用した人がいる世帯。全世帯に占める割合ではない。2014年までは「迷惑メールを受信」という項目名。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003161390",
    "cdTab": "00100",
    "cdCat09": "100",
    "cdCat01": "150",
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003161390"
  },
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "supplementalSources": [
    {
      "years": [
        2010,
        2011,
        2012,
        2013,
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003161390",
        "cdTab": "00100",
        "cdCat09": "100",
        "cdCat01": "160",
        "displayName": "通信利用動向調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003161390"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat の県別の表で、この項目の値があるのは2015年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2015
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
