import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const divorcedPopulationMale: MetricConfig = {
  "isActive": true,
  "key": "divorced-population-male",
  "title": "離別人口",
  "subtitle": "男性・15歳以上",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "cdCat01": "A1604001",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003445236",
    "cdCat01": "0",
    "cdCat02": "1",
    "cdCat03": "4",
    "cdCat04": "00",
    "cdTab": "2020_01",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003445236"
  },
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003174980",
        "cdCat01": "0000",
        "cdCat02": "0000",
        "cdCat03": "0010",
        "cdCat04": "0050",
        "cdTab": "320",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003174980"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003052123",
        "cdCat01": "001",
        "cdCat02": "000",
        "cdCat03": "005",
        "cdCat04": "000",
        "cdTab": "320",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003052123"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": "all",
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      },
      {
        "type": "series",
        "metric": "divorced-population-male-age-15-19",
        "label": "男性・15〜19歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-male-age-20-24",
        "label": "男性・20〜24歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-male-age-25-29",
        "label": "男性・25〜29歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-male-age-30-34",
        "label": "男性・30〜34歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-male-age-35-39",
        "label": "男性・35〜39歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-male-age-40-44",
        "label": "男性・40〜44歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-male-age-40-49",
        "label": "男性・40〜49歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-male-age-45-49",
        "label": "男性・45〜49歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-male-age-50-54",
        "label": "男性・50〜54歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-male-age-50-59",
        "label": "男性・50〜59歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-male-age-55-59",
        "label": "男性・55〜59歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-male-age-60-64",
        "label": "男性・60〜64歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-male-age-65-69",
        "label": "男性・65〜69歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-male-age-70-74",
        "label": "男性・70〜74歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-male-age-75-79",
        "label": "男性・75〜79歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-male-age-80-84",
        "label": "男性・80〜84歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-male-age-85plus",
        "label": "男性・85歳以上",
      },
      {
        "type": "series",
        "metric": "divorced-population-female",
        "label": "女性",
      },
      {
        "type": "series",
        "metric": "divorced-population-female-age-15-19",
        "label": "女性・15〜19歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-female-age-20-24",
        "label": "女性・20〜24歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-female-age-25-29",
        "label": "女性・25〜29歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-female-age-30-34",
        "label": "女性・30〜34歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-female-age-35-39",
        "label": "女性・35〜39歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-female-age-40-44",
        "label": "女性・40〜44歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-female-age-40-49",
        "label": "女性・40〜49歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-female-age-45-49",
        "label": "女性・45〜49歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-female-age-50-54",
        "label": "女性・50〜54歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-female-age-50-59",
        "label": "女性・50〜59歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-female-age-55-59",
        "label": "女性・55〜59歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-female-age-60-64",
        "label": "女性・60〜64歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-female-age-65-69",
        "label": "女性・65〜69歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-female-age-70-74",
        "label": "女性・70〜74歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-female-age-75-79",
        "label": "女性・75〜79歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-female-age-80-84",
        "label": "女性・80〜84歳",
      },
      {
        "type": "series",
        "metric": "divorced-population-female-age-85plus",
        "label": "女性・85歳以上",
      },
    ]
  }
};
