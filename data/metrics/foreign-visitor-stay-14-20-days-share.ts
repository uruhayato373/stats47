import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignVisitorStay1420DaysShare: MetricConfig = {
  "key": "foreign-visitor-stay-14-20-days-share",
  "title": "訪日外国人の訪問者のうち滞在14〜20日の割合",
  "description": "その都道府県を訪れた訪日外国人のうち、日本での滞在日数が14〜20日の人の割合。",
  "note": "日本を出国する外国人への聞き取りによる標本調査の推計。その都道府県を訪れたと答えた人が最も少ない県で約50人のため、下位の県の差は小さくても意味を持たない。",
  "unit": "％",
  "category": "tourism",
  "source": {
    "kind": "estat",
    "statsDataId": "0003317308",
    "cdTab": "130",
    "cdCat01": "150",
    "cdCat02": "00130",
    "areaAxis": {
      "axis": "area",
      "scheme": "name"
    },
    "displayName": "訪日外国人消費動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003317308"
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
