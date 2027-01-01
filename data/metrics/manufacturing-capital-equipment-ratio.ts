import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const manufacturingCapitalEquipmentRatio: MetricConfig = {
  "key": "manufacturing-capital-equipment-ratio",
  "title": "製造業の従業者1人当たり有形固定資産額",
  "description": "工場の土地や建物、機械などの年末時点の額を、従業者数で割った値 (資本装備率)。",
  "note": "従業者30人以上の事業所が対象。",
  "unit": "千円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003145990",
    "cdCat01": "060025000",
    "cdCat02": "00",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003145990"
  },
  "denominator": "none",
  "surveyId": "industrial-statistics",
  "supplementalSources": [
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003131538",
        "cdCat01": "060025000",
        "cdCat02": "00",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003131538"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003097942",
        "cdCat01": "060020000",
        "cdCat02": "00",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097942"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [2007],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014160",
        "cdCat01": "060020000",
        "cdCat02": "00",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014160"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [2008],
      "source": {
        "kind": "estat",
        "statsDataId": "0003031588",
        "cdCat01": "060020000",
        "cdCat02": "00",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003031588"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [2009],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086672",
        "cdCat01": "060020000",
        "cdCat02": "00",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086672"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [2010],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094951",
        "cdCat01": "060020000",
        "cdCat02": "00",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094951"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [2011],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389791",
        "cdCat01": "260",
        "cdCat02": "1750",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389791"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [2016],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389422",
        "cdCat01": "260",
        "cdCat02": "01490",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389422"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに、2016年より後のこの項目の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2016]},
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
