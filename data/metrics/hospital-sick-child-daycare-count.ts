import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hospitalSickChildDaycareCount: MetricConfig = {
  "key": "hospital-sick-child-daycare-count",
  "title": "職員向けの病児保育がある病院数",
  "subtitle": "院内保育",
  "description": "職員の子どもが病気のときに預かる保育を行っている病院の数。",
  "note": "調査した年の10月1日現在。医療施設調査のうち3年に1度の詳しい調査の値。医療施設のある県で数える。職員のための保育で、地域の病児保育とは別のもの。",
  "unit": "施設",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004024859",
    "cdTab": "51",
    "cdCat01": "6",
    "cdCat03": "1",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004024859"
  },
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004002023",
        "cdCat01": "6",
        "cdTab": "51",
        "cdCat03": "1",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004002023"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003295960",
        "cdCat01": "6",
        "cdTab": "51",
        "cdCat03": "1",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003295960"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003124651",
        "cdCat02": "1",
        "cdCat03": "6",
        "cdTab": "51",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003124651"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2014,
      2017,
      2020,
      2023
    ]
  },
  "yearFormat": "calendar",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 0 },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "medical-facility-survey",
  "isActive": true,
};
