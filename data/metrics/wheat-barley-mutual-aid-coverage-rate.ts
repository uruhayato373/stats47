import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const wheatBarleyMutualAidCoverageRate: MetricConfig = {
  "key": "wheat-barley-mutual-aid-coverage-rate",
  "title": "麦共済の加入率(面積)",
  "description": "麦の作付面積のうち、麦共済に加入している面積の割合。",
  "note": "農作物共済（収穫量の減少などに共済金を支払う農業の公的な保険）の集計。産年（収穫の年）ごとの値。2019年産から加入が任意になり、収入保険へ移る農家もあるため、加入の量は作付面積全体を表さない。麦は小麦・大麦・裸麦の合計。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004042249",
    "cdCat02": "1007",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農作物共済統計表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004042249"
  },
  "denominator": "none",
  "surveyId": "crop-mutual-aid-statistics",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002124431",
        "cdCat02": "1007",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002124431"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003421369",
        "cdTab": "250",
        "cdCat01": "130",
        "displayName": "農作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003421369"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014,
        2015,
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003356390",
        "cdTab": "250",
        "cdCat01": "130",
        "displayName": "農作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003356390"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001794574",
        "cdCat02": "007",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001794574"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2020
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
