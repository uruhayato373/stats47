import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const agriculturalMutualAidAccountPersonnelRetirementPayMunicipal: MetricConfig = {
  "key": "agricultural-mutual-aid-account-personnel-retirement-pay-municipal",
  "title": "農業共済事業会計の退職金",
  "subtitle": "市町村・人件費の状況・退職金",
  "description": "地方財政状況調査の「農業共済事業会計決算の状況（法適を含む。）」に載る市町村ごとの値で、原表の項目は「人件費の状況・3.退職金」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173061",
    "cdTab": "100100",
    "cdCat01": "560",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173061"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 1989,
    "to": 2018
  },
  "yearFormat": "fiscal",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
