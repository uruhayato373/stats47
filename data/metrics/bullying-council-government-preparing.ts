import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bullyingCouncilGovernmentPreparing: MetricConfig = {
  "key": "bullying-council-government-preparing",
  "title": "都道府県と指定都市のいじめ問題対策連絡協議会の設置状況",
  "subtitle": "設置に向けて検討中",
  "description": "都道府県自身がいじめ問題対策連絡協議会の設置に向けて検討している場合を1、そうでない場合を0とした値。",
  "note": "値は1（当てはまる）か0（当てはまらない）の2段階で、順位はこの2つに分かれる。2016年度・2017年度は全都道府県が同じ値で順位が作れないため、載せていない。指定都市の値はすべて同じで順位が作れないため、載せていない。",
  "unit": "自治体",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003408963",
    "cdTab": "230",
    "cdCat01": "140",
    "displayName": "児童生徒の問題行動・不登校等生徒指導上の諸課題に関する調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003408963"
  },
  "surveyId": "student-guidance-issues-survey",
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "後の年度は全都道府県が同じ値で順位が作れず、2017年度より後の県別の表も無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2015
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "denominator": "none",
  "isActive": true
};
