import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const childWelfareFacilityStaffCountExclNurseryFullSurvey: MetricConfig = {
  "key": "child-welfare-facility-staff-count-excl-nursery-full-survey",
  "title": "児童福祉施設等の従事者数",
  "subtitle": "保育所等を除く・常勤・2017年まで",
  "description": "保育所等を除く児童福祉施設などで常勤で働く人の数。",
  "note": "全部の施設を調べていた2017年までの値。2018年からは標本調査の推計値に変わり、今の値とは比べられないため分けて載せている。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010110",
    "cdCat01": "J250203",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "denominator": "none",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "2018年から標本調査の推計値に変わった"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2002,
    "to": 2017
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
