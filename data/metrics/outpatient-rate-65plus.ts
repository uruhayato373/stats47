import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const outpatientRate65plus: MetricConfig = {
  "key": "outpatient-rate-65plus",
  "title": "病気やけがで通院している65歳以上の割合",
  "description": "65歳以上の人口千人あたりの、病院や診療所などに通っている人の数（通院者率）。",
  "note": "2019年の大規模調査の値。抽出調査で、推計値。入院している人は含まない。",
  "unit": "人（人口千対）",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003442413",
    "cdTab": "1670",
    "cdCat01": "470",
    "cdCat02": "1",
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003442413"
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
        "statsDataId": "0003201688",
        "cdTab": "1670",
        "cdCat01": "470",
        "cdCat02": "1",
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003201688"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003169448",
        "cdTab": "1670",
        "cdCat01": "470",
        "cdCat02": "1",
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003169448"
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
