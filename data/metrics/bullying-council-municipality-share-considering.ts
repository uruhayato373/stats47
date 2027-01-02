import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bullyingCouncilMunicipalityShareConsidering: MetricConfig = {
  "key": "bullying-council-municipality-share-considering",
  "title": "いじめ問題対策連絡協議会の設置状況別の市町村の割合",
  "subtitle": "設置するかどうかを検討中",
  "description": "都道府県内の市町村のうち、いじめ問題対策連絡協議会を設置するかどうかを検討している市町村が占める割合。",
  "note": "市町村には指定都市と東京都の特別区を含む。調査で数えた市町村の数が実際の市町村の数と一致しない県がある。市町村が少ない県は1つの市町村で割合が大きく変わる。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003408965",
    "cdTab": "260",
    "cdCat01": "150",
    "displayName": "児童生徒の問題行動・不登校等生徒指導上の諸課題に関する調査",
    "valueScale": 100,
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "denominator": "none",
  "isActive": true
};
