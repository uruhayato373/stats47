import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const industryBusinessSupportServicesScheduledEarnings: MetricConfig = {
  "key": "industry-business-support-services-scheduled-earnings",
  "title": "ビル清掃・警備などの事業サービス業の月給（残業代を除く）",
  "description": "企業規模10人以上の事業所の一般労働者（短時間労働者を除く）のうち、事業サービス業で働く人の、6月分の所定内給与額の平均。",
  "note": "賃金構造基本統計調査の抽出調査による推計値で、事業所がある都道府県で数える。残業代と賞与は含まない。税や社会保険料を引く前の額。業種を細かく分けると標本が少なくなり、年ごとの変動が大きい。2020年に推計の方法が変わったため、2019年以前と2020年以降をそのまま比べられない。",
  "unit": "千円",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003426933",
    "cdTab": "10,42",
    "cdCat01": "01",
    "cdCat02": "01",
    "cdCat03": "01",
    "cdCat04": "106",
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
        "cdCat03": "01",
        "cdCat04": "106",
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
