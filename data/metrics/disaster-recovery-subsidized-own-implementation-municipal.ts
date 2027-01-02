import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const disasterRecoverySubsidizedOwnImplementationMunicipal: MetricConfig = {
  "key": "disaster-recovery-subsidized-own-implementation-municipal",
  "title": "災害復旧事業費",
  "subtitle": "市町村・補助事業費・その団体で行うもの",
  "description": "地方財政状況調査の「投資的経費の状況　その３　災害復旧事業費の状況」に載る市町村ごとの値で、原表の項目は「補助事業費・災害復旧事業費・その団体で行うもの」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172916",
    "cdTab": "100100",
    "cdCat01": "110",
    "cdCat03": "110",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172916"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 1989,
    "to": 2009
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
