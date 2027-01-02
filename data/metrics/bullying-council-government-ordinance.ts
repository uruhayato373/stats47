import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bullyingCouncilGovernmentOrdinance: MetricConfig = {
  "key": "bullying-council-government-ordinance",
  "title": "都道府県と指定都市のいじめ問題対策連絡協議会の設置状況",
  "subtitle": "条例で設置",
  "description": "都道府県の値は都道府県自身が、市の値は指定都市自身が、いじめ問題対策連絡協議会を条例で設置している場合を1、そうでない場合を0とした値。",
  "note": "値は1（当てはまる）か0（当てはまらない）の2段階で、順位はこの2つに分かれる。市の値は指定都市の2017年度だけ。",
  "unit": "自治体",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003408963",
    "cdTab": "230",
    "cdCat01": "120",
    "displayName": "児童生徒の問題行動・不登校等生徒指導上の諸課題に関する調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003408963"
  },
  "surveyId": "student-guidance-issues-survey",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2015,
    "to": 2017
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "type": "series",
        "metric": "bullying-council-government-other-body",
        "label": "条例によらない会議体を設置"
      },
      {
        "type": "series",
        "metric": "bullying-council-government-preparing",
        "label": "設置に向けて検討中"
      }
    ]
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003408964",
    "cdTab": "230",
    "cdCat01": "120",
    "displayName": "児童生徒の問題行動・不登校等生徒指導上の諸課題に関する調査"
  },
  "denominator": "none",
  "isActive": true
};
