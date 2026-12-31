import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const smallEstablishmentMonthlyCashEarningsAccommodationFood: MetricConfig = {
  "key": "small-establishment-monthly-cash-earnings-accommodation-food",
  "title": "従業員1〜4人の事業所の月給",
  "subtitle": "宿泊業・飲食サービス業",
  "description": "従業員1〜4人の事業所で働く宿泊業・飲食サービス業の労働者の、7月にきまって支給する現金給与額の平均。",
  "note": "常用労働者が1〜4人の事業所の抽出調査で、各年7月の値。賞与は含まない。業種を分けると標本が少なく、年ごとの変動が大きい。",
  "unit": "円",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003138102",
    "cdTab": "3058",
    "cdCat01": "001",
    "cdCat02": "M",
    "displayName": "毎月勤労統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003138102"
  },
  "denominator": "none",
  "surveyId": "monthly-labour-survey",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2009,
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
