import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const prefecturalAndMunicipalEducationBoardCountSize10OrMore: MetricConfig = {
  "key": "prefectural-and-municipal-education-board-count-size-10-or-more",
  "title": "都道府県と市町村の教育委員会の数",
  "subtitle": "10人制以上",
  "description": "各都道府県にある、都道府県と市町村（特別区、事務組合などを含む）の教育委員会のうち、委員会の区分が「10人制以上」のものの数。",
  "note": "各年5月1日現在。教育行政調査は2年に1回。該当する教育委員会が無い都道府県は値が無い。「人制」は原表の教育委員会の設置類型の区分。",
  "unit": "委員会",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003363877",
    "cdCat01": "00000200",
    "cdCat02": "00000100",
    "displayName": "地方教育費調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003363877"
  },
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003363900",
        "cdCat01": "00000200",
        "cdCat02": "00000100",
        "displayName": "地方教育費調査"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年度より後の県別の表が無い"
  },
  "surveyId": "local-education-expense-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015,
      2017
    ]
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
  "denominator": "none",
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
