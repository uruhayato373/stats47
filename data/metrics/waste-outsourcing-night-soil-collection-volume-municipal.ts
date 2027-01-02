import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const wasteOutsourcingNightSoilCollectionVolumeMunicipal: MetricConfig = {
  "key": "waste-outsourcing-night-soil-collection-volume-municipal",
  "title": "し尿の収集委託の年間総収集量",
  "subtitle": "市町村の廃棄物処理の委託業務",
  "description": "地方財政状況調査の「廃棄物処理の委託業務」に載る市町村ごとの値で、原表の項目は「収集業務・年間総収集量(kl),(t)・1.し尿処理」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "kl",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172969",
    "cdTab": "130200",
    "cdCat03": "100",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172969"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 1989,
    "to": 2007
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
