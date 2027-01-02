import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const roadFundingGeneralRevenueLocalRoadImprovementGrantMunicipal: MetricConfig = {
  "key": "road-funding-general-revenue-local-road-improvement-grant-municipal",
  "title": "道路関係経費の財源",
  "subtitle": "市町村・一般財源等・地方道路整備臨時交付金",
  "description": "地方財政状況調査の「道路関係経費財源の内訳」に載る市町村ごとの値で、原表の項目は「六.一般財源等・11.地方道路整備臨時交付金」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172970",
    "cdTab": "100100",
    "cdCat01": "310",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172970"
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
