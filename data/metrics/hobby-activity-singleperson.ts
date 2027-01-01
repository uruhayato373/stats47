import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hobbyActivitySingleperson: MetricConfig = {
  "key": "hobby-activity-singleperson",
  "title": "趣味・娯楽の行動者数（単身世帯主・男女計・総数・全年齢）",
  "unit": "千人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003455926",
    "cdTab": "202101A02",
    "cdCat03": "0",
    "cdCat04": "0",
    "cdCat01": "0",
    "cdCat02": "0",
    "displayName": "趣味・娯楽の行動者数（単身世帯主・男女計・総数・全年齢, 2021年）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003455926",
  },
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003188611",
        "cdCat06": "H02",
        "cdTab": "2016A11",
        "cdCat01": "0",
        "cdCat03": "0",
        "cdCat04": "0",
        "cdCat05": "0",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003188611"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065361",
        "cdCat01": "002",
        "cdCat04": "001",
        "cdCat02": "001",
        "cdCat03": "00",
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065361"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
  ],
  "years": {
    "years": [
      2011,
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
