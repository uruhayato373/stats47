import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const specialLocalConsumptionTaxRevenue: MetricConfig = {
  "key": "special-local-consumption-tax-revenue",
  "title": "特別地方消費税の収入額",
  "subtitle": "都道府県財政",
  "description": "都道府県の決算で、飲食や宿泊にかかった特別地方消費税の年間の収入済額。",
  "note": "廃止後に入った滞納分は含めていない。都道府県の会計の決算で、市町村の会計は含まない。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173108",
    "cdTab": "100100",
    "cdCat01": "180",
    "cdCat03": "300",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173108"
  },
  "denominator": "none",
  "surveyId": "local-finance",
  "seriesEnd": {
    "lastYear": 1999,
    "reason": "特別地方消費税は2000年3月末で廃止された"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1989,
    "to": 1999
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
