import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const siteAreaPerDwellingDetached: MetricConfig = {
  "isActive": true,
  "key": "site-area-per-dwelling-detached",
  "title": "1住宅当たり敷地面積",
  "subtitle": "一戸建",
  "unit": "ｍ2",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010108",
    "cdCat01": "H214010",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "supplementalSources": [
    {
      "years": [
        1998
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000081670",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "001",
        "cdCat04": "900",
        "cdCat05": "001",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000081670"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": []
  }
};
