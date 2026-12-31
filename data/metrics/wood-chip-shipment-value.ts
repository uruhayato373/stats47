import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const woodChipShipmentValue: MetricConfig = {
  "key": "wood-chip-shipment-value",
  "title": "木材チップの出荷額",
  "description": "工業統計調査の品目「木材チップ」の出荷額。",
  "note": "従業者4人以上の事業所が対象。値が伏せられた県は順位に含まれない。2020年の調査の金額は、2019年1年間の値。",
  "unit": "百万円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003448100",
    "cdCat01": "121311",
    "cdCat02": "01020",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003448100"
  },
  "denominator": "none",
  "surveyId": "industrial-statistics",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003432848",
        "cdCat01": "121311",
        "cdCat02": "01020",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003432848"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389973",
        "cdCat01": "121311",
        "cdCat02": "01020",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389973"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003325902",
        "cdCat01": "121311",
        "cdCat02": "01020",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003325902"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003143771",
        "cdCat01": "121311",
        "cdCat02": "01020",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003143771"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2020,
    "reason": "工業統計調査は2020年分が最後で、その後の製造業の県別の値は経済センサスと経済構造実態調査にある"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2014,
      2017,
      2018,
      2019,
      2020
    ]
  },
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
