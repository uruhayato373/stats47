import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const industrialLandPrice: MetricConfig = {
  "key": "industrial-land-price",
  "title": "標準価格",
  "subtitle": "平均価格・工業地",
  "unit": "円/m2",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010103",
    "cdCat01": "C5405",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "city",
  ],
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "years": {
    "from": 2005,
    "to": 2005,
  },
  "yearFormat": "calendar",
  "calculation": {
    "isCalculated": false,
  },
  "seoTitle": "標準価格（平均価格）（工業地）",
  "isActive": true,
};
