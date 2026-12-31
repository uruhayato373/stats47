import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const prefectureNationalDisbursementAgriculture: MetricConfig = {
  "key": "prefecture-national-disbursement-agriculture",
  "title": "農林水産業の事業に国が出した支出金",
  "subtitle": "都道府県財政",
  "description": "農林水産業の事業のために国から都道府県へ出たお金。",
  "note": "都道府県の決算の値で、市町村の分は含まない。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173049",
    "cdCat01": "220",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173049"
  },
  "denominator": "none",
  "surveyId": "local-finance",
  "seriesEnd": {
    "lastYear": 2002,
    "reason": "e-Stat のデータベースに2002年度より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1989,
    "to": 2002
  },
  "yearFormat": "fiscal",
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "千円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
