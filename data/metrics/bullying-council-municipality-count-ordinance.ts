import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bullyingCouncilMunicipalityCountOrdinance: MetricConfig = {
  "key": "bullying-council-municipality-count-ordinance",
  "title": "いじめ問題対策連絡協議会の設置状況別の市町村数",
  "subtitle": "条例で設置",
  "description": "都道府県内の市町村のうち、いじめ問題対策連絡協議会を条例で設置している市町村の数。",
  "note": "市町村には指定都市と東京都の特別区を含む。調査で数えた市町村の数が実際の市町村の数と一致しない県がある。",
  "unit": "市町村",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003408965",
    "cdTab": "240",
    "cdCat01": "120",
    "displayName": "児童生徒の問題行動・不登校等生徒指導上の諸課題に関する調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003408965"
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
        "metric": "bullying-council-municipality-count-other-body",
        "label": "条例によらない会議体を設置"
      },
      {
        "type": "series",
        "metric": "bullying-council-municipality-count-preparing",
        "label": "設置に向けて検討中"
      },
      {
        "type": "series",
        "metric": "bullying-council-municipality-count-considering",
        "label": "設置するかどうかを検討中"
      },
      {
        "type": "series",
        "metric": "bullying-council-municipality-count-none",
        "label": "設置しない"
      },
      {
        "type": "series",
        "metric": "bullying-council-municipality-share-ordinance",
        "label": "条例で設置の割合"
      },
      {
        "type": "series",
        "metric": "bullying-council-municipality-share-other-body",
        "label": "条例によらない会議体を設置の割合"
      },
      {
        "type": "series",
        "metric": "bullying-council-municipality-share-preparing",
        "label": "設置に向けて検討中の割合"
      },
      {
        "type": "series",
        "metric": "bullying-council-municipality-share-considering",
        "label": "設置するかどうかを検討中の割合"
      },
      {
        "type": "series",
        "metric": "bullying-council-municipality-share-none",
        "label": "設置しないの割合"
      }
    ]
  },
  "denominator": "none",
  "isActive": true
};
