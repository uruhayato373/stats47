import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bullyingInquiryBodyGovernmentBoardPreparingDesignatedCity: MetricConfig = {
  "key": "bullying-inquiry-body-government-board-preparing-designated-city",
  "title": "都道府県と指定都市のいじめ重大事態の調査機関の設置状況",
  "subtitle": "教育委員会の附属機関・設置に向けて検討中・指定都市の2017年度",
  "description": "指定都市自身が条例により、いじめの重大事態の調査または再調査を行う教育委員会の附属機関の設置に向けて検討している場合を1、そうでない場合を0とした値。",
  "note": "値は1（当てはまる）か0（当てはまらない）の2段階で、順位はこの2つに分かれる。指定都市の2017年度だけの値。2017年度の都道府県の値はすべて0。",
  "unit": "自治体",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003408967",
    "cdTab": "230",
    "cdCat01": "140",
    "cdCat02": "100",
    "displayName": "児童生徒の問題行動・不登校等生徒指導上の諸課題に関する調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003408967"
  },
  "surveyId": "student-guidance-issues-survey",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年度より後の指定都市の表が無い"
  },
  "entities": [
    "city"
  ],
  "years": {
    "from": 2017,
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
    "isCalculated": false
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003408967",
    "cdTab": "230",
    "cdCat01": "140",
    "cdCat02": "100",
    "displayName": "児童生徒の問題行動・不登校等生徒指導上の諸課題に関する調査"
  },
  "denominator": "none",
  "isActive": true
};
