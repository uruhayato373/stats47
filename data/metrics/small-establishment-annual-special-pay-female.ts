import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const smallEstablishmentAnnualSpecialPayFemale: MetricConfig = {
  "key": "small-establishment-annual-special-pay-female",
  "title": "従業員1〜4人の事業所の賞与",
  "subtitle": "女性",
  "description": "従業員1〜4人の事業所で1年以上働く女性が、過去1年間に特別に支払われた現金給与（賞与など）の平均額。",
  "note": "常用労働者が1〜4人の事業所の抽出調査で、各年7月の値。前年8月から当年7月までに支払われた額。",
  "unit": "円",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003138102",
    "cdTab": "3059",
    "cdCat01": "003",
    "cdCat02": "TL",
    "displayName": "毎月勤労統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003138102"
  },
  "denominator": "none",
  "surveyId": "monthly-labour-survey",
  "supplementalSources": [
    {
      "years": [
        2004,
        2005,
        2006,
        2007,
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003138253",
        "cdTab": "3059",
        "cdCat01": "003",
        "cdCat02": "TL",
        "displayName": "毎月勤労統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003138253"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2004,
    "to": 2014
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
