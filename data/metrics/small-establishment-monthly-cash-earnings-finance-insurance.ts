import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const smallEstablishmentMonthlyCashEarningsFinanceInsurance: MetricConfig = {
  "key": "small-establishment-monthly-cash-earnings-finance-insurance",
  "title": "従業員1〜4人の事業所の月給",
  "subtitle": "金融業・保険業",
  "description": "従業員1〜4人の事業所で働く金融業・保険業の労働者の、7月にきまって支給する現金給与額の平均。",
  "note": "常用労働者が1〜4人の事業所の抽出調査で、各年7月の値。賞与は含まない。業種を分けると標本が少なく、年ごとの変動が大きい。値の無い県は、調べた事業所が少なく公表されていない。",
  "unit": "円",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003138102",
    "cdTab": "3058",
    "cdCat01": "001",
    "cdCat02": "J",
    "displayName": "毎月勤労統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003138102"
  },
  "denominator": "none",
  "surveyId": "monthly-labour-survey",
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "次の年は、値のある県が5県に満たない"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2009,
    "to": 2013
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
