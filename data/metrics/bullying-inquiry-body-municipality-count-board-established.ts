import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bullyingInquiryBodyMunicipalityCountBoardEstablished: MetricConfig = {
  "key": "bullying-inquiry-body-municipality-count-board-established",
  "title": "いじめ重大事態の調査機関の設置状況別の市町村数",
  "subtitle": "教育委員会の附属機関・設置済",
  "description": "都道府県内の市町村のうち、条例により、いじめの重大事態の調査または再調査を行う教育委員会の附属機関を設置済みである市町村の数。",
  "note": "市町村には指定都市と東京都の特別区を含む。調査で数えた市町村の数が実際の市町村の数と一致しない県がある。",
  "unit": "市町村",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003408968",
    "cdTab": "240",
    "cdCat01": "110",
    "cdCat02": "100",
    "displayName": "児童生徒の問題行動・不登校等生徒指導上の諸課題に関する調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003408968"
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
        "metric": "bullying-inquiry-body-municipality-count-board-preparing",
        "label": "教育委員会の附属機関・設置に向けて検討中"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-municipality-count-board-considering",
        "label": "教育委員会の附属機関・設置するかどうかを検討中"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-municipality-count-board-none",
        "label": "教育委員会の附属機関・設置しない"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-municipality-count-head-established",
        "label": "長の附属機関・設置済"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-municipality-count-head-preparing",
        "label": "長の附属機関・設置に向けて検討中"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-municipality-count-head-considering",
        "label": "長の附属機関・設置するかどうかを検討中"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-municipality-count-head-none",
        "label": "長の附属機関・設置しない"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-municipality-share-board-established",
        "label": "教育委員会の附属機関・設置済の割合"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-municipality-share-board-preparing",
        "label": "教育委員会の附属機関・設置に向けて検討中の割合"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-municipality-share-board-considering",
        "label": "教育委員会の附属機関・設置するかどうかを検討中の割合"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-municipality-share-board-none",
        "label": "教育委員会の附属機関・設置しないの割合"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-municipality-share-head-established",
        "label": "長の附属機関・設置済の割合"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-municipality-share-head-preparing",
        "label": "長の附属機関・設置に向けて検討中の割合"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-municipality-share-head-considering",
        "label": "長の附属機関・設置するかどうかを検討中の割合"
      },
      {
        "type": "series",
        "metric": "bullying-inquiry-body-municipality-share-head-none",
        "label": "長の附属機関・設置しないの割合"
      }
    ]
  },
  "denominator": "none",
  "isActive": true
};
