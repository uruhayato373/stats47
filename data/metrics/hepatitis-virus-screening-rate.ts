import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hepatitisVirusScreeningRate: MetricConfig = {
  "key": "hepatitis-virus-screening-rate",
  "title": "40歳の肝炎ウイルス検診の受診率",
  "description": "市区町村が実施する40歳検診のうち、B型とC型の肝炎ウイルス検診を同時に受けた人の受診率。",
  "note": "2022年度の集計。市区町村が健康増進事業として行う40歳検診が対象で、職場などで受けた検査は含まない。B型だけ・C型だけの受診率もほとんどの県でほぼ同じ値になる。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004064915",
    "cdTab": "630",
    "cdCat01": "400",
    "displayName": "地域保健・健康増進事業報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004064915"
  },
  "denominator": "none",
  "surveyId": "regional-health-promotion-report",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
  },
  "yearFormat": "fiscal",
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
