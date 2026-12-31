import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const workerHealthCheckupTwiceYearlyEstablishmentRate: MetricConfig = {
  "key": "worker-health-checkup-twice-yearly-establishment-rate",
  "title": "年2回以上の定期健康診断をする事業場の割合",
  "description": "定期健康診断を実施した事業場のうち、年に2回以上実施した事業場の割合。",
  "note": "報告の義務がある、労働者が50人以上の事業場の結果。事業場がある都道府県で数える。深夜業などの業務がある事業場は年2回の健診が義務付けられている。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003326702",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "110"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
