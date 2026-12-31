import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const sightseeingForeignVisitorAverageNights: MetricConfig = {
  "key": "sightseeing-foreign-visitor-average-nights",
  "title": "観光目的の訪日外国人の県内の平均泊数",
  "description": "観光・レジャーが主な目的でその都道府県を訪れた訪日外国人の、県内での1人当たりの平均泊数。",
  "note": "日本を出国する外国人への聞き取りによる標本調査の推計。観光・レジャー目的でその都道府県を訪れたと答えた人が最も少ない県で約30人のため、下位の県の差は小さくても意味を持たない。",
  "unit": "泊",
  "category": "tourism",
  "source": {
    "kind": "estat",
    "statsDataId": "0003317391",
    "cdTab": "120",
    "cdCat01": "190",
    "cdCat02": "00100",
    "areaAxis": {
      "axis": "area",
      "scheme": "name"
    },
    "displayName": "訪日外国人消費動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003317391"
  },
  "denominator": "none",
  "surveyId": "inbound-consumption-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年より後の年の、訪問地の県別にこの項目を集計した表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
