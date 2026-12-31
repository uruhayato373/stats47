import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const communityFarmingDissolvedCount: MetricConfig = {
  "key": "community-farming-dissolved-count",
  "title": "解散・廃止した集落営農の数",
  "description": "1年の間に解散や廃止をした集落営農の数。",
  "note": "集落営農は、集落を単位に農家が共同で農業生産に取り組む組織。毎年2月1日現在の調査。",
  "unit": "集落営農",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003370146",
    "cdCat01": "180",
    "displayName": "集落営農実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003370146"
  },
  "denominator": "none",
  "surveyId": "community-farming-survey",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003321230",
        "cdCat01": "002",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003321230"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003217768",
        "cdCat01": "002",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003217768"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009,
        2010,
        2011,
        2012,
        2013,
        2014,
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003369951",
        "cdCat01": "180",
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003369951"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "2019年より後の県別の表は区分の組み方が変わり、同じ形では取り出せない"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2009,
    "to": 2018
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
