import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const communityFarmingOperatedLandArea: MetricConfig = {
  "key": "community-farming-operated-land-area",
  "title": "集落営農が経営する耕地の面積",
  "description": "集落営農が自ら経営している耕地の面積。",
  "note": "集落営農は、集落を単位に農家が共同で農業生産に取り組む組織。毎年2月1日現在の調査。農作業だけを請け負っている耕地は含まない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001871536",
    "cdCat01": "002",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "集落営農実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001871536"
  },
  "denominator": "none",
  "surveyId": "community-farming-survey",
  "supplementalSources": [
    {
      "years": [
        2005,
        2006,
        2007,
        2008,
        2009,
        2010,
        2011,
        2012,
        2013,
        2014,
        2015,
        2016,
        2017,
        2018,
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003368790",
        "cdTab": "0100",
        "cdCat01": "100",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003368790"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2005,
    "to": 2020
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
