import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const soybeanMutualAidInsuredFarmCount: MetricConfig = {
  "key": "soybean-mutual-aid-insured-farm-count",
  "title": "大豆共済に加入する農家の数",
  "description": "大豆の畑作物共済に加入した農家の実戸数。",
  "note": "畑作物共済（大豆などの畑作物の収穫量の減少に共済金を支払う農業の公的な保険）の集計。産年（収穫の年）ごとの値で、大豆の共済を扱う県だけを含む。",
  "unit": "戸",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001918623",
    "cdCat02": "003",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "畑作物共済統計表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001918623"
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
        "statsDataId": "0003366392",
        "cdCat01": "130",
        "cdCat02": "100",
        "cdCat03": "130",
        "displayName": "畑作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003366392"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001793374",
        "cdCat01": "004",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "畑作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001793374"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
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
    "from": 2014,
    "to": 2018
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
