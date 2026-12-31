import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const overnightDomesticTravelerCountByDestination: MetricConfig = {
  "key": "overnight-domestic-traveler-count-by-destination",
  "title": "国内の宿泊旅行で訪れた延べ人数",
  "description": "その県を主な目的地にした国内の宿泊旅行の延べ人数。",
  "note": "旅行の主な目的地の都道府県で集計した値で、県内の住民の旅行も含む。標本調査にもとづく推計値。",
  "unit": "千人",
  "category": "tourism",
  "source": {
    "kind": "estat",
    "statsDataId": "0003300795",
    "cdCat01": "100",
    "cdCat02": "110",
    "cdCat03": "110",
    "displayName": "旅行・観光消費動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003300795"
  },
  "denominator": "none",
  "surveyId": "travel-tourism-consumption-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに、この区分の2016年より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
    "to": 2016
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
