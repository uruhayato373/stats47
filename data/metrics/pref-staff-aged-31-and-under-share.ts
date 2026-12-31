import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const prefStaffAged31AndUnderShare: MetricConfig = {
  "key": "pref-staff-aged-31-and-under-share",
  "title": "31歳以下の都道府県職員の割合",
  "description": "都道府県の職員のうち31歳以下の人の割合。",
  "note": "都道府県の普通会計の職員 (警察官・教員・臨時職員を含む) が対象。年齢は2004年度の調査時点。",
  "unit": "％",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173340",
    "cdCat03": "100",
    "axisRatio": {
      "axis": "tab",
      "numeratorCodes": [
        "200200",
        "200300",
        "200400"
      ],
      "denominatorCodes": [
        "200100"
      ]
    },
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173340"
  },
  "denominator": "none",
  "surveyId": "local-finance",
  "seriesEnd": {
    "lastYear": 2004,
    "reason": "e-Stat のデータベースの年齢別の表は2004年度の1回だけ"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2004,
    "to": 2004
  },
  "yearFormat": "fiscal",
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
