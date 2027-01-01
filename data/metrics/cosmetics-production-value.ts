import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const cosmeticsProductionValue: MetricConfig = {
  "key": "cosmetics-production-value",
  "title": "化粧品の生産額",
  "description": "県内の工場で1年間に作った化粧品の金額。",
  "note": "化粧品を作る工場がある県の値。値が無い県は、工場が無いか公表されていない。",
  "unit": "百万円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003437036",
    "areaAxis": {
      "axis": "area",
      "scheme": "name"
    },
    "timeScope": "annual",
    "displayName": "経済産業省生産動態統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003437036",
    "valueScale": 0.001
  },
  "denominator": "none",
  "surveyId": "industrial-production-statistics",
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003340982",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "timeScope": "annual",
        "displayName": "経済産業省生産動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003340982"
      },
      "reason": "主出典の表に無い年を、同じ項目を載せた別の回の表から補う (値のつながりを確認)",
      "valueScale": 0.001
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003235750",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "timeScope": "annual",
        "displayName": "経済産業省生産動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003235750"
      },
      "reason": "主出典の表に無い年を、同じ項目を載せた別の回の表から補う (値のつながりを確認)",
      "valueScale": 0.001
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003235750",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "timeScope": "annual",
        "displayName": "経済産業省生産動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003235750"
      },
      "reason": "主出典の表に無い年を、同じ項目を載せた別の回の表から補う (値のつながりを確認)",
      "valueScale": 0.001
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003121385",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "timeScope": "annual",
        "displayName": "経済産業省生産動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003121385"
      },
      "reason": "主出典の表に無い年を、同じ項目を載せた別の回の表から補う (値のつながりを確認)",
      "valueScale": 1
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003097449",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "timeScope": "annual",
        "displayName": "経済産業省生産動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097449"
      },
      "reason": "主出典の表に無い年を、同じ項目を載せた別の回の表から補う (値のつながりを確認)",
      "valueScale": 1
    },
    {
      "years": [
        2010,
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003143431",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "timeScope": "annual",
        "displayName": "経済産業省生産動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003143431"
      },
      "reason": "主出典の表に無い年を、同じ項目を載せた別の回の表から補う (値のつながりを確認)",
      "valueScale": 1
    },
    {
      "years": [
        2006,
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003015225",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "timeScope": "annual",
        "displayName": "経済産業省生産動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003015225"
      },
      "reason": "主出典の表に無い年を、同じ項目を載せた別の回の表から補う (値のつながりを確認)",
      "valueScale": 1
    }
  ],
  "seriesEnd": {
    "lastYear": 2020,
    "reason": "e-Stat のデータベースに、2020年より後の化粧品の生産額の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2006,
      2007,
      2010,
      2011,
      2012,
      2013,
      2016,
      2017,
      2018,
      2019,
      2020
    ]
  },
  "yearExclusions": [
    {
      "years": [2014, 2015],
      "kind": "value-error",
      "reason": "静岡県の値が過大とみられるため。同じ水準だった2016年の静岡県の値 (4,237億円) は、次の回の表で1,645億円に直されたが、2014年と2015年は直した値が公表されていない"
    }
  ],
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
