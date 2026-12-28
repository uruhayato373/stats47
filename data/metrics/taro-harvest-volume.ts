import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const taroHarvestVolume: MetricConfig = {
  "key": "taro-harvest-volume",
  "title": "さといもの収穫量",
  "subtitle": "2022年産",
  "description": "1年間に収穫されたさといもの重さ。",
  "note": "農林水産省「作物統計調査」の野菜の値。47都道府県すべてを調べる年は限られ、他の年は主な産地だけの調査なので、全県の値がある2022年産を使う。調査対象が少なく公表されない北海道は、順位に含まない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002116332",
    "cdCat02": "1003",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002116332"
  },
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
    "domain": { "mode": "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "crop-statistics",
  "isActive": true,
};
