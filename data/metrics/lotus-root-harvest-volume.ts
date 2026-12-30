import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const lotusRootHarvestVolume: MetricConfig = {
  "key": "lotus-root-harvest-volume",
  "title": "れんこんの収穫量",
  "subtitle": "2022年産",
  "description": "1年間に収穫されたれんこんの重さ。",
  "note": "農林水産省「作物統計調査」の野菜の値。47都道府県すべてを調べる年は限られ、他の年は主な産地だけの調査なので、全県を調べた2022年産を使う。収穫がない北海道・青森・山形・群馬・東京・神奈川・山梨と、調査対象が少なく公表されない岩手・秋田・福島・埼玉・福井・和歌山・高知・宮崎・沖縄は、順位に含まない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002116330",
    "cdCat02": "1003",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002116330"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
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
  "isActive": true,
};
