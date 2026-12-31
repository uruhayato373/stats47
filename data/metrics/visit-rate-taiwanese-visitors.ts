import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const visitRateTaiwaneseVisitors: MetricConfig = {
  "key": "visit-rate-taiwanese-visitors",
  "title": "訪日台湾人旅行者の訪問率",
  "description": "日本を訪れた台湾からの旅行者のうち、その都道府県を訪れた人の割合。",
  "note": "日本を出国する外国人への聞き取りによる標本調査の推計で、回答が少ない県は値がぶれやすい。1人が複数の都道府県を訪れるため、各県の値の合計は100%を超える。2014年は千葉県の値が2015年以降と大きく違い、集め方がそろわないとみて載せていない。",
  "unit": "％",
  "category": "tourism",
  "source": {
    "kind": "estat",
    "statsDataId": "0003317412",
    "cdTab": "150",
    "cdArea": "00110",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "訪日外国人消費動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003317412"
  },
  "denominator": "none",
  "surveyId": "inbound-consumption-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年より後の年の県別の国籍別訪問率が無い"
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
