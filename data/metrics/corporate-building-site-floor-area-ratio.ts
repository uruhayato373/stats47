import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const corporateBuildingSiteFloorAreaRatio: MetricConfig = {
  "key": "corporate-building-site-floor-area-ratio",
  "title": "法人の建物敷地に対する延べ床面積の割合",
  "description": "法人が敷地とともに所有する建物について、敷地の所有面積に対する延べ床面積の比率の平均。実際に使われている容積の大きさを表す。",
  "note": "建物がある都道府県で数えた値で、法人の本社がどこにあるかは問わない。標本調査にもとづく推計値で、国と地方公共団体は含まない。都市計画で定める容積率の上限ではなく実績の値。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003184981",
    "cdTab": "260",
    "cdCat01": "100",
    "cdCat02": "000",
    "displayName": "法人土地・建物基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003184981"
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
