import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicPawnshopAccountExpenditureTransfersOutToOtherAccountsMunicipal: MetricConfig = {
  "key": "public-pawnshop-account-expenditure-transfers-out-to-other-accounts-municipal",
  "title": "公益質屋事業会計の歳出",
  "subtitle": "市町村・繰出金・その他の会計へのもの",
  "description": "地方財政状況調査の「公益質屋事業会計決算の状況」に載る市町村ごとの値で、原表の項目は「歳出・繰出金・その他の会計へのもの」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173065",
    "cdTab": "100100",
    "cdCat01": "280",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173065"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 1989,
    "to": 2002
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
