import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicNurseryTeacherCountFormerCoverage: MetricConfig = {
  "key": "public-nursery-teacher-count-former-coverage",
  "title": "保育所等の保育士数",
  "subtitle": "公営・認定こども園を含む・2022年まで",
  "description": "公営の保育所と保育所型認定こども園で働く保育士の数。",
  "note": "幼保連携型認定こども園を集計に含む2022年までの値。2023年からは含まなくなり、今の値とは比べられないため分けて載せている。2018年からは標本調査の推計値。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010110",
    "cdCat01": "J252601",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "denominator": "none",
  "seriesEnd": {
    "lastYear": 2022,
    "reason": "2023年から幼保連携型認定こども園が集計から外れた"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2002,
      2003,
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
      2019,
      2020,
      2021,
      2022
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
    "isCalculated": false
  },
  "isActive": true
};
