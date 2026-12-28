import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const totalAreaIncludingNorthernTerritoriesAndTakeshima: MetricConfig = {
  "key": "total-area-including-northern-territories-and-takeshima",
  "title": "総面積",
  "subtitle": "北方地域及び竹島を含む",
  "unit": "１００Ｋm2",
  "category": "landweather",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010202",
    "cdCat01": "#B011001",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 1975,
    "to": 2024,
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    // 元の単位は 100km²。そのまま出すと「834.22100km²」と数字がつながって読めないので、km² にして出す
    "conversionFactor": 100,
    "decimalPlaces": 0,
    "displayUnit": "km²",
  },
  "calculation": {
    "isCalculated": false,
  },
  "seoTitle": "総面積（北方地域及び竹島を含む）",
  "isActive": true,
};
