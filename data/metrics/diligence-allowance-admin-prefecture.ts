import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const diligenceAllowanceAdminPrefecture: MetricConfig = {
  "key": "diligence-allowance-admin-prefecture",
  "title": "一般行政職 勤勉手当",
  "description": "都道府県の一般行政職員1人当たりの勤勉手当の支給額。",
  "note": "各年4月1日時点の調査。",
  "unit": "円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003132963",
    "cdTab": "810",
    "cdCat01": "30",
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003132963"
  },
  "denominator": "none",
  "surveyId": "local-public-employee-salary",
  "supplementalSources": [
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003131773",
        "cdTab": "810",
        "cdCat01": "30",
        "displayName": "地方公務員給与実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003131773"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースの表は2013年の調査まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2013
    ]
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
