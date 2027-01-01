import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const floweringTreeShipment: MetricConfig = {
  "key": "flowering-tree-shipment",
  "title": "花木の出荷量",
  "description": "花木類の1年間の出荷数量。",
  "unit": "千本",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001873373",
    "cdCat02": "007",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "花木等生産状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001873373"
  },
  "denominator": "none",
  "surveyId": "flower-tree-production-survey",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003313902",
        "cdCat01": "009",
        "displayName": "花木等生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003313902"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003348657",
        "cdCat01": "009",
        "displayName": "花木等生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003348657"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003348670",
        "cdCat01": "009",
        "displayName": "花木等生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003348670"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "e-Stat のデータベースに2018年より後の花き・花木の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2014,
      2015,
      2016,
      2018
    ]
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
  "isActive": true
};
