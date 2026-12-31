import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const soybeanMutualAidPayoutAmount: MetricConfig = {
  "key": "soybean-mutual-aid-payout-amount",
  "title": "大豆共済で支払われた共済金",
  "description": "大豆の被害に対して支払われた畑作物共済の共済金の総額。",
  "note": "畑作物共済（大豆などの畑作物の収穫量の減少に共済金を支払う農業の公的な保険）の集計。産年（収穫の年）ごとの値で、大豆の共済を扱う県だけを含む。",
  "unit": "億円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001918650",
    "valueScale": 1e-8,
    "cdCat02": "012",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "畑作物共済統計表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001918650"
  },
  "denominator": "none",
  "surveyId": "field-crop-mutual-aid-statistics",
  "supplementalSources": [
    {
      "years": [
        2014,
        2015,
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003366402",
        "cdCat01": "400",
        "cdCat02": "130",
        "cdCat03": "100",
        "displayName": "畑作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003366402"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "2019年産以降の大豆の引受と被害の表は、県の合計と引受方式ごとの行が同じ分類に並び、県の合計だけを指定できない。"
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
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
