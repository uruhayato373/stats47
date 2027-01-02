import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bullyingPolicyMunicipalityCountAdopted: MetricConfig = {
  "key": "bullying-policy-municipality-count-adopted",
  "title": "いじめ防止基本方針の策定状況別の市町村数",
  "subtitle": "策定済",
  "description": "都道府県内の市町村のうち、地方いじめ防止基本方針を策定済みである市町村の数。",
  "note": "市町村には指定都市と東京都の特別区を含む。調査で数えた市町村の数が実際の市町村の数と一致しない県がある。",
  "unit": "市町村",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003408962",
    "cdTab": "240",
    "cdCat01": "110",
    "displayName": "児童生徒の問題行動・不登校等生徒指導上の諸課題に関する調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003408962"
  },
  "surveyId": "student-guidance-issues-survey",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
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
        "metric": "bullying-policy-municipality-count-drafting",
        "label": "策定に向けて検討中"
      },
      {
        "type": "series",
        "metric": "bullying-policy-municipality-count-considering",
        "label": "策定するかどうかを検討中"
      },
      {
        "type": "series",
        "metric": "bullying-policy-municipality-count-none",
        "label": "策定しない"
      },
      {
        "type": "series",
        "metric": "bullying-policy-municipality-share-adopted",
        "label": "策定済の割合"
      },
      {
        "type": "series",
        "metric": "bullying-policy-municipality-share-drafting",
        "label": "策定に向けて検討中の割合"
      },
      {
        "type": "series",
        "metric": "bullying-policy-municipality-share-considering",
        "label": "策定するかどうかを検討中の割合"
      },
      {
        "type": "series",
        "metric": "bullying-policy-municipality-share-none",
        "label": "策定しないの割合"
      }
    ]
  },
  "denominator": "none",
  "isActive": true
};
