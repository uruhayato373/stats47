import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const debtPlannedRoadsAndStreetsGuaranteeOrLossCompensationMunicipal: MetricConfig = {
  "key": "debt-planned-roads-and-streets-guarantee-or-loss-compensation-municipal",
  "title": "債務負担行為の翌年度以降の支出予定額",
  "subtitle": "市町村・目的は道路・街路・債務保証又は損失補償に係るもの",
  "description": "地方財政状況調査の「債務負担行為の状況 その２ 目的別状況」に載る市町村ごとの値で、原表の項目は「翌年度以降の支出予定額・道路・街路・5.債務保証又は損失補償に係るもの」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172985",
    "cdTab": "100100",
    "cdCat01": "110",
    "cdCat03": "150",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172985"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 1989,
    "to": 2006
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
