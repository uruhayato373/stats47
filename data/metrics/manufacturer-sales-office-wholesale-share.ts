import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const manufacturerSalesOfficeWholesaleShare: MetricConfig = {
  "key": "manufacturer-sales-office-wholesale-share",
  "title": "卸売の販売額に占めるメーカーの販売拠点の割合",
  "description": "商業統計調査の卸売業の年間商品販売額のうち、製造業の会社の販売事業所（支店・営業所など）が占める割合。",
  "note": "法人の事業所が対象。",
  "unit": "％",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003149502",
    "cdCat01": "0031000",
    "cdCat03": "1",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "010010000"
      ],
      "denominatorCodes": [
        "010000000"
      ]
    },
    "displayName": "商業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003149502"
  },
  "denominator": "none",
  "surveyId": "commercial-statistics",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに、2014年より後の商業統計調査の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2014
  },
  "yearFormat": "calendar",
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
