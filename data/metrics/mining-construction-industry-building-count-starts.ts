import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const miningConstructionIndustryBuildingCountStarts: MetricConfig = {
  "key": "mining-construction-industry-building-count-starts",
  "title": "鉱業・建設業用の建築物の着工棟数",
  "description": "年度中に工事が始まった鉱業・採石業・砂利採取業・建設業に使う建築物の棟数。新築・増築・改築を合わせて数える。",
  "note": "値は建築工事届をもとにした着工ベースで、建物がある地域で数える。市区町村の値は2011年度から。合併前の旧市町村の値は載せていないため、市区町村の合計は都道府県の値と一致しないことがある。",
  "unit": "棟",
  "category": "construction",
  "surveyId": "housing-starts-statistics",
  "source": {
    "kind": "estat",
    "statsDataId": "0003119730",
    "cdTab": "12",
    "cdCat01": "11",
    "cdCat02": "31",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003119730"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004019381",
    "cdTab": "12",
    "cdCat01": "31",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004019381"
  },
  "supplementalSources": [
    {
      "years": [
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
        "statsDataId": "0003117502",
        "cdTab": "12",
        "cdCat01": "31",
        "displayName": "建築着工統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003117502"
      },
      "reason": "市区町村の2019年度以前の値を、同じ項目・同じ単位の前の回の表から補う (県内の市区町村の合計が都道府県の値とつながることを確認)",
      "entities": [
        "city"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2003,
    "to": 2023
  },
  "yearFormat": "fiscal",
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "棟/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "isActive": true
};
