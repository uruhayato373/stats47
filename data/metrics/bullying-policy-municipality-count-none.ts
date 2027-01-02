import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bullyingPolicyMunicipalityCountNone: MetricConfig = {
  "key": "bullying-policy-municipality-count-none",
  "title": "いじめ防止基本方針の策定状況別の市町村数",
  "subtitle": "策定しない",
  "description": "都道府県内の市町村のうち、地方いじめ防止基本方針を策定しないとしている市町村の数。",
  "note": "市町村には指定都市と東京都の特別区を含む。調査で数えた市町村の数が実際の市町村の数と一致しない県がある。2015年度・2017年度は全都道府県が同じ値で順位が作れないため、載せていない。",
  "unit": "市町村",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003408962",
    "cdTab": "240",
    "cdCat01": "140",
    "displayName": "児童生徒の問題行動・不登校等生徒指導上の諸課題に関する調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003408962"
  },
  "surveyId": "student-guidance-issues-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "後の年度は全都道府県が同じ値で順位が作れず、2017年度より後の県別の表も無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
    "to": 2016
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
