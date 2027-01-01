import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const specialNursingHomeCount: MetricConfig = {
  "key": "special-nursing-home-count",
  "title": "介護老人福祉施設数",
  "subtitle": "総数",
  "note": "2017年と2018年の間に段差がある。増減は、2017年までと2018年からに分けて見る。",
  "unit": "所",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010110",
    "cdCat01": "J230127",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  // 市区町村の値は、都道府県版を足す前 (2026-12-08) と同じ表・項目から取る (取り込みの値を変えないため明示する)
  "citySource": {
    "kind": "estat",
    "statsDataId": "0000020210",
    "cdCat01": "J230127",
    "displayName": "社会・人口統計体系（市区町村データ・廃置分合処理済）",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "supplementalSources": [
    {
      "years": [1997, 1998, 1999, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017],
      "source": {
        "kind": "estat",
        "statsDataId": "0000010110",
        "cdCat01": "J230121",
        "displayName": "社会・人口統計体系",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000010110"
      },
      "reason": "主出典の項目は2018年からなので、同じ施設を数えた同じ体系の項目から補う (2018年以降は両方にあり、県の並びが続くことを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {"years": [1997, 1998, 1999, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023]},
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};
