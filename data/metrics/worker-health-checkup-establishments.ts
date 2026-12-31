import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const workerHealthCheckupEstablishments: MetricConfig = {
  "key": "worker-health-checkup-establishments",
  "title": "定期健康診断を実施した事業場数",
  "description": "定期健康診断の結果を報告した事業場の数。",
  "note": "報告の義務がある、労働者が50人以上の事業場の結果。事業場がある都道府県で数える。",
  "unit": "事業場",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003326702",
    "cdCat02": "100",
    "displayName": "定期健康診断結果報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003326702"
  },
  "denominator": "none",
  "surveyId": "periodic-health-checkup-report",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2017
  },
  "yearFormat": "calendar",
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
        "unit": "事業場/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
