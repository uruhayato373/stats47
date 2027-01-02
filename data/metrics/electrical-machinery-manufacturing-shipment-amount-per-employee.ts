import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const electricalMachineryManufacturingShipmentAmountPerEmployee: MetricConfig = {
  "key": "electrical-machinery-manufacturing-shipment-amount-per-employee",
  "title": "電気機械製造業の従業者1人当たり出荷額",
  "description": "電気機械製造業の事業所の、従業者1人当たりの製造品出荷額等。工業統計調査 工業地区編が公表する値。",
  "note": "従業者4人以上の事業所が対象。原表が公表する値で、出荷額を従業者数で単純に割った値とは一致しない。2007年は改定前の産業分類の区分の値。",
  "unit": "千円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003145990",
    "cdCat01": "040030000",
    "cdCat02": "29",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003145990"
  },
  "supplementalSources": [
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003131538",
        "cdCat01": "040030000",
        "cdCat02": "29",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003131538"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003097942",
        "cdCat01": "040030000",
        "cdCat02": "29",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097942"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094951",
        "cdCat01": "040030000",
        "cdCat02": "29",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094951"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086672",
        "cdCat01": "040030000",
        "cdCat02": "29",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086672"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003031588",
        "cdCat01": "040030000",
        "cdCat02": "29",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003031588"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014160",
        "cdCat01": "040030000",
        "cdCat02": "27",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014160"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う"
    }
  ],
  "surveyId": "industrial-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007,
      2008,
      2009,
      2010,
      2012,
      2013,
      2014
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "denominator": {
    "kind": "person",
    "per": 1,
    "scope": "従業者"
  },
  "groupKey": "electrical-machinery-manufacturing-shipment-amount",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
