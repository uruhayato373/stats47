import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const company1000PlusScheduledEarnings: MetricConfig = {
  "key": "company-1000-plus-scheduled-earnings",
  "title": "フルタイムで働く人の月給（残業代を除く）",
  "subtitle": "従業員1,000人以上の企業",
  "description": "従業員1,000人以上の企業の事業所で働く一般労働者の、6月分の所定内給与額の平均（男女計）。",
  "note": "賃金構造基本統計調査の抽出調査による推計値で、事業所がある都道府県で数える。2020年に推計の方法が変わったため、2019年以前と2020年以降をそのまま比べられない。",
  "unit": "千円",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003426933",
    "cdTab": "10,42",
    "cdCat01": "01",
    "cdCat02": "01",
    "cdCat03": "02",
    "cdCat04": "01",
    "displayName": "賃金構造基本統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003426933"
  },
  "supplementalSources": [
    {
      "years": [
        2010,
        2011,
        2012,
        2013,
        2014,
        2015,
        2016,
        2017,
        2018,
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003084609",
        "cdTab": "42",
        "cdCat01": "01",
        "cdCat02": "01",
        "cdCat03": "02",
        "cdCat04": "01",
        "displayName": "賃金構造基本統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003084609"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "wage-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2023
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
