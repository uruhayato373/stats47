import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hobbyActivityByCouple: MetricConfig = {
  "key": "hobby-activity-by-couple",
  "title": "共働き世帯の夫の趣味・娯楽行動者推定人口",
  "unit": "千人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003455918",
    "cdTab": "202101A02",
    "cdCat03": "0",
    "cdCat01": "1",
    "cdCat02": "1",
    "displayName": "共働き世帯の夫の趣味・娯楽行動者推定人口",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003455918",
  },
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003188607",
        "cdCat05": "H02",
        "cdCat01": "1",
        "cdCat03": "1",
        "cdTab": "2016A11",
        "cdCat04": "0",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003188607"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
  ],
  "years": {
    "years": [
      2016,
      2021
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "isActive": true,
};
