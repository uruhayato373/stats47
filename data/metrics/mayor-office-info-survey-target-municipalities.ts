import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mayorOfficeInfoSurveyTargetMunicipalities: MetricConfig = {
  "key": "mayor-office-info-survey-target-municipalities",
  "title": "首長部局の社会教育行政を調べた市町村の数",
  "description": "社会教育調査の首長部局の調査で、情報提供方法の表に載る都道府県ごとの市町村の数です。",
  "note": "情報を提供した市町村の数を読むときの母数です。調査で数えた数なので、ほかの統計の市町村数と一致しないことがあります。",
  "unit": "市町村",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003223460",
    "cdCat01": "260",
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003223460",
    "cdTab": "040"
  },
  "surveyId": "social-education-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007,
      2010,
      2014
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
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003079784",
        "cdCat01": "260",
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079784",
        "cdTab": "040"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003021816",
        "cdCat01": "180",
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003021816",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        }
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに、2014年度より後の首長部局の情報提供方法の表が無い"
  },
  "denominator": "none",
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
