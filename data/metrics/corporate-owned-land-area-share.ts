import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const corporateOwnedLandAreaShare: MetricConfig = {
  "key": "corporate-owned-land-area-share",
  "title": "県の面積に占める法人所有地の割合",
  "description": "都道府県の面積に対して、法人が所有している土地の面積が占める割合。",
  "note": "土地がある都道府県で数えた値で、法人の本社がどこにあるかは問わない。標本調査にもとづく推計値で、国と地方公共団体は含まない。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003187455",
    "cdTab": "840",
    "cdCat01": "100",
    "displayName": "法人土地・建物基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003187455"
  },
  "denominator": "none",
  "surveyId": "corporate-land-building-survey",
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースに、法人土地・建物基本調査の2013年より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2013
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
