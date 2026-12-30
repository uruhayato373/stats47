import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const moveReasonJobTransferRate: MetricConfig = {
  "key": "move-reason-job-transfer-rate",
  "title": "転勤で引っ越した人の割合",
  "subtitle": "過去5年の転居者に占める割合",
  "description": "過去5年以内に転居した人のうち、転居の主な理由が「本人の仕事の都合 (転勤のため)」の人の割合。",
  "note": "2022年10月1日現在の就業構造基本調査 (標本調査) の推計値。2017年10月以降の転居が対象。本人の転勤だけで、家族の転勤に伴う転居は含まない。県内の引っ越しも含み、今住んでいる都道府県で数える。転居理由が不詳の人は分母から除く。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008568",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat02": "1",
    "cdCat04": "0",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "13"
      ],
      "denominatorCodes": [
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008568"
  },
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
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
  "isActive": true,
};
