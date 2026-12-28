import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const childWelfareFacilityStaffCountExclNursery: MetricConfig = {
  "isActive": true,
  "key": "child-welfare-facility-staff-count-excl-nursery",
  "title": "児童福祉施設等の従事者数",
  "subtitle": "保育所等を除く・常勤",
  "description": "保育所等を除く児童福祉施設などで常勤で働く人の数。",
  "note": "社会福祉施設等調査の10月1日時点の数。2018年に標本調査の推計値へ変わったため、2018年からの値を掲載する。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010110",
    "cdCat01": "J250203",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2018,
    "to": 2023
  },
  "yearExclusions": [
    {
      "years": [2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017],
      "kind": "series-break",
      "reason": "2018年に全数調査から標本調査の推計値へ変わり、それより前の実数と同じ系列として比べられないため (note のとおり)"
    }
  ],
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  }
};
