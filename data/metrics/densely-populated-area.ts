import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const denselyPopulatedArea: MetricConfig = {
  "key": "densely-populated-area",
  "title": "人口集中地区面積",
  "unit": "ｋｍ2",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "cdCat01": "A1802",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "years": [
      1960,
      1965,
      1970,
      1975,
      1980,
      1985,
      1990,
      1995,
      2000,
      2005,
      2010,
      2015,
      2020,
      2025
    ]
  },
  "supplementalSources": [
    {
      "years": [2025],
      "source": {
        "kind": "estat",
        "statsDataId": "0004065883",
        "cdTab": "2025_47",
        "cdCat01": "0000A",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004065883",
      },
      "reason": "社会・人口統計体系に令和7年国勢調査（2026-09-29公表）が未反映のため、国勢調査の表（0004065883）から直接取る。人口集中地区符号「総数」の面積（参考）。2020年は旧表 0003445101 の同じ分類で、社会・人口統計体系に値のある 984 市区町村（政令指定都市の区を含む）のすべてが一致することを確認済み (2026-12-26)。2025年は968件で、人口集中地区の無い市区町村は表に載らず欠測になる。都道府県も同じ表から取る。",
    },
    {
      "years": [
        1960
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003413758",
        "cdTab": "1790",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003413758"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1965
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003413758",
        "cdTab": "1790",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003413758"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1970
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003413758",
        "cdTab": "1790",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003413758"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
  ],
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2,
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": { "kind": "population", "per": 100000 },
        "unit": "ｋｍ2/10万人",
        "decimalPlaces": 1,
      },
      {
        "denominator": { "kind": "area", "per": 100 },
        "unit": "ｋｍ2/100km²",
        "decimalPlaces": 2,
      },
    ],
  },
  "isActive": true,
};
