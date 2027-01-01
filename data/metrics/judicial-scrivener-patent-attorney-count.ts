import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const judicialScrivenerPatentAttorneyCount: MetricConfig = {
  "key": "judicial-scrivener-patent-attorney-count",
  "title": "司法書士・弁理士の人数",
  "description": "国勢調査の就業者のうち、司法書士と弁理士の数（職業分類「弁理士、司法書士」）。",
  "note": "住んでいる県で数え、調査の週の主な仕事で分類する。抽出調査票を抜き出して集計した推計値で、人数の少ない県は誤差が大きい。2005年は現在に近い職業分類に組み替えた集計。2000年以前は調査した当時の分類による。",
  "unit": "人",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003464348",
    "cdCat01": "0",
    "cdCat03": "0",
    "cdCat02": "17c",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003464348"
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
        "cdCat03": "0490",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003209700"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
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
        "cdCat03": "049",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003085833"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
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
        "cdCat02": "049",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003024289"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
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
        "cdCat02": "035",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033586"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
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
