import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const governorMayorOfficeMeetingCountIncludingCosponsored: MetricConfig = {
  "key": "governor-mayor-office-meeting-count-including-cosponsored",
  "title": "知事や市町村長の部局の集会や行事の開催件数",
  "subtitle": "主催と共催",
  "description": "首長部局が主催または共催した諸集会の件数。",
  "note": "共催を含む。調査の前年度1年間の実績。市区町村の値は政令指定都市だけ。仙台市は原表の地域コードがほかの表と違うため載らない。市区町村の値は2014年度だけ。",
  "unit": "件",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003366270",
    "cdCat01": "030",
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003366270"
  },
  "surveyId": "social-education-survey",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2007,
      2010,
      2014
    ]
  },
  "yearFormat": "fiscal",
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
        "unit": "件/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003080130",
        "cdCat01": "030",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003080130"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた2011年度の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003022670",
        "cdCat01": "030",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003022670"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた2008年度の回の表から補う",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003366270",
    "cdCat01": "030",
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003366270"
  },
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "isActive": true
};
