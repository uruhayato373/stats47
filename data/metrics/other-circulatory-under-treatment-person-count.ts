import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const otherCirculatoryUnderTreatmentPersonCount: MetricConfig = {
  "key": "other-circulatory-under-treatment-person-count",
  "title": "高血圧・脳卒中・狭心症など以外の循環器の病気で通院している人の数",
  "description": "高血圧症、脳卒中、狭心症・心筋梗塞を除く、そのほかの循環器の病気で病院や診療所などに通っている人の推計数。",
  "note": "2019年の大規模調査の値。抽出調査で、推計値。入院している人は含まない。複数回答。",
  "unit": "千人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003442412",
    "cdTab": "1840",
    "cdCat01": "100",
    "cdCat02": "250",
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003442412"
  },
  "denominator": "none",
  "surveyId": "comprehensive-living-conditions-survey",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004069383",
        "cdTab": "4780",
        "cdCat01": "100",
        "cdCat02": "250",
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004069383"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004061936",
        "cdTab": "4780",
        "cdCat01": "100",
        "cdCat02": "250",
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004061936"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "e-Stat のデータベースに2019年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2013,
      2016,
      2019
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "千人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
