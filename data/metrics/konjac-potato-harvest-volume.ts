import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const konjacPotatoHarvestVolume: MetricConfig = {
  "key": "konjac-potato-harvest-volume",
  "title": "こんにゃくいもの収穫量",
  "subtitle": "2024年産",
  "description": "1年間に収穫されたこんにゃくいもの重さ。",
  "note": "農林水産省「作物統計調査」の2024年産。全国の都道府県を調べる年は限られ、他の年は主な産地だけの調査になる。収穫がない秋田・沖縄と、調査対象が少なく公表されない北海道・和歌山は、順位に含まない。0は1tに満たない量。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004046432",
    "cdCat02": "1004",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004046432"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2024,
    "to": 2024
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
