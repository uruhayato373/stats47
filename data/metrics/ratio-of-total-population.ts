import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ratioOfTotalPopulation: MetricConfig = {
  "key": "ratio-of-total-population",
  "title": "全国総人口に占める割合",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010201",
    "cdCat01": "#A01101",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "supplementalSources": [
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003448233",
        "cdTab": "003",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003448233"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 1975,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2,
  },
  "calculation": {
    "isCalculated": false,
  },
  "seoTitle": "全国総人口に占める人口割合（A1101/A1101(全国)）",
  "isActive": true,
};
