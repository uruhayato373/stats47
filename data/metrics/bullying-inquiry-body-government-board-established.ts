import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bullyingInquiryBodyGovernmentBoardEstablished: MetricConfig = {
  "key": "bullying-inquiry-body-government-board-established",
  "title": "都道府県と指定都市のいじめ重大事態の調査機関の設置状況",
  "subtitle": "教育委員会の附属機関・設置済",
  "description": "都道府県の値は都道府県自身が、市の値は指定都市自身が、条例により、いじめの重大事態の調査または再調査を行う教育委員会の附属機関を設置済みである場合を1、そうでない場合を0とした値。",
  "note": "値は1（当てはまる）か0（当てはまらない）の2段階で、順位はこの2つに分かれる。市の値は指定都市の2017年度だけ。",
  "unit": "自治体",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003408966",
    "cdTab": "230",
    "cdCat01": "110",
    "cdCat02": "100",
    "displayName": "児童生徒の問題行動・不登校等生徒指導上の諸課題に関する調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003408966"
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
        "metric": "bullying-inquiry-body-government-board-preparing",
        "label": "教育委員会の附属機関・設置に向けて検討中"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-government-board-considering",
        "label": "教育委員会の附属機関・設置するかどうかを検討中"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-government-board-none",
        "label": "教育委員会の附属機関・設置しない"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-government-head-public-established",
        "label": "長の附属機関（公立学校の再調査）・設置済"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-government-head-public-preparing",
        "label": "長の附属機関（公立学校の再調査）・設置に向けて検討中"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-government-head-public-considering",
        "label": "長の附属機関（公立学校の再調査）・設置するかどうかを検討中"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-government-head-public-none",
        "label": "長の附属機関（公立学校の再調査）・設置しない"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-government-head-private-established",
        "label": "長の附属機関（私立学校の再調査）・設置済"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-government-head-private-considering",
        "label": "長の附属機関（私立学校の再調査）・設置するかどうかを検討中"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-government-head-private-none",
        "label": "長の附属機関（私立学校の再調査）・設置しない"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-government-board-preparing-designated-city",
        "label": "教育委員会の附属機関・設置に向けて検討中（指定都市）"
      }
    ]
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003408967",
    "cdTab": "230",
    "cdCat01": "110",
    "cdCat02": "100",
    "displayName": "児童生徒の問題行動・不登校等生徒指導上の諸課題に関する調査"
  },
  "denominator": "none",
  "isActive": true
};
