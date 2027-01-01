import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const alstroemeriaCutFlowerArea: MetricConfig = {
  "key": "alstroemeria-cut-flower-area",
  "title": "アルストロメリア(切り花)の作付面積",
  "description": "作物統計調査の花きの調査で調べたアルストロメリア(切り花)の作付面積。",
  "note": "ほぼ全ての県を調べた年の値で、主な産地だけの年は含まない。値が無い県は、該当が無いか公表されていない。",
  "unit": "a",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002114875",
    "cdCat02": "1001",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002114875"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003422194",
        "cdCat01": "100",
        "cdCat02": "240",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003422194"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003313726",
        "cdCat01": "110",
        "cdCat02": "280",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003313726"
      },
      "areaRemap": "single-prefecture-region",
      "entities": ["prefecture"],
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2002,
        2003,
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003313730",
        "cdCat01": "110",
        "cdCat02": "280",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003313730"
      },
      "areaRemap": "single-prefecture-region",
      "entities": ["prefecture"],
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003214423",
        "cdCat01": "001",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003214423"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003073076",
        "cdCat01": "001",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003073076"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003103835",
        "cdCat01": "001",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003103835"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2002,
      2003,
      2004,
      2007,
      2010,
      2013,
      2016,
      2019,
      2022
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
