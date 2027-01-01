import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const governmentManagerWorkerCount: MetricConfig = {
  "key": "government-manager-worker-count",
  "title": "議員・首長や管理職の公務員の人数",
  "description": "国勢調査の就業者のうち、国や地方の議員、首長、役所の管理職などの管理的公務員の数（職業分類「管理的公務員」）。",
  "note": "住んでいる県で数え、調査の週の主な仕事で分類する。抽出調査票を抜き出して集計した推計値で、人数の少ない県は誤差が大きい。2005年は現在に近い職業分類に組み替えた集計。2000年以前は調査した当時の分類による。",
  "unit": "人",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003464348",
    "cdCat01": "0",
    "cdCat03": "0",
    "cdCat02": "01",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003464348"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003464387",
    "cdCat01": "01",
    "cdCat02": "0",
    "cdTab": "2020_05",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003464387"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003209700",
        "cdCat01": "0000",
        "cdCat02": "0000",
        "cdCat03": "0020",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003209700"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003085833",
        "cdCat01": "000",
        "cdCat02": "000",
        "cdCat03": "002",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003085833"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003024289",
        "cdCat01": "000",
        "cdCat03": "000",
        "cdCat02": "002",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003024289"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1990
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000031701",
        "cdCat01": "000",
        "cdCat03": "000",
        "cdCat02": "067",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000031701"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1995
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000032560",
        "cdCat01": "000",
        "cdCat03": "000",
        "cdCat02": "067",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000032560"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1985
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000030908",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat04": "000",
        "cdCat03": "054",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000030908"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033586",
        "cdCat01": "000",
        "cdCat03": "000",
        "cdCat02": "070",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033586"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003209865",
        "cdCat01": "0000",
        "cdCat02": "0000",
        "cdCat03": "0020",
        "cdTab": "1",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003209865"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003085775",
        "cdCat01": "000",
        "cdCat02": "000",
        "cdCat03": "002",
        "cdTab": "1",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003085775"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      1985,
      1990,
      1995,
      2000,
      2005,
      2010,
      2015,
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
