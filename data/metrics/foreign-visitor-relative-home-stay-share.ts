import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignVisitorRelativeHomeStayShare: MetricConfig = {
  "key": "foreign-visitor-relative-home-stay-share",
  "title": "訪日外国人の訪問者のうち親族・知人宅に泊まった割合",
  "description": "その都道府県を訪れた訪日外国人のうち、日本滞在中に親族や知人の家に泊まった人の割合。",
  "note": "日本を出国する外国人への聞き取りによる標本調査の推計。その都道府県を訪れたと答えた人が最も少ない県で約50人のため、下位の県の差は小さくても意味を持たない。泊まった場所は、その都道府県とは限らない。複数の回答ができるため、選択肢の割合を足すと100%を超える。",
  "unit": "％",
  "category": "tourism",
  "source": {
    "kind": "estat",
    "statsDataId": "0003317313",
    "cdTab": "130",
    "cdCat01": "200",
    "cdCat02": "00140",
    "areaAxis": {
      "axis": "area",
      "scheme": "name"
    },
    "displayName": "訪日外国人消費動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003317313"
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
