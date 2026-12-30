import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const loquatHarvestVolume: MetricConfig = {
  "key": "loquat-harvest-volume",
  "title": "びわの収穫量",
  "subtitle": "2020年産",
  "description": "1年間に収穫されたびわの重さ。",
  "note": "農林水産省「作物統計調査」の果樹の値。翌年以降の統計は主な産地だけの調査なので、全県を調べた2020年産を使う。収穫がない北海道・青森・岩手・秋田・山形・福島・茨城・群馬・富山・山梨・長野・岐阜と、調査対象が少なく公表されない滋賀は、順位に含まない。0は1tに満たない量。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001931839",
    "cdCat02": "003",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001931839"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2020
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
