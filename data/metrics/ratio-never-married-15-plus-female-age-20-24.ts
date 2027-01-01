import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ratioNeverMarried15PlusFemaleAge2024: MetricConfig = {
  "isActive": true,
  "key": "ratio-never-married-15-plus-female-age-20-24",
  "title": "未婚者割合",
  "subtitle": "女性・20〜24歳",
  "description": "国勢調査の女性20〜24歳のうち、まだ結婚したことのない人の割合。分母は、配偶関係が分からない人を除いた人口。",
  "note": "2015年以降は、配偶関係が分からない人を総務省が推計で補った値（不詳補完値）を使う。2020年は2025年と比べられるように作り直した遡及集計で、最初に公表された補完値とは最大で1ポイントほど違う。2010年以前は、分からない人を除いて計算した値。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": ["A1601022"],
      "denominatorCodes": ["A1601022", "A1602022", "A1604022"],
    },
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004066272",
    "cdCat01": "0",
    "cdCat02": "2",
    "cdCat03": "1",
    "cdCat04": "02",
    "cdTab": "2025_43",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066272"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      1980,
      1985,
      1990,
      1995,
      2000,
      2005,
      2010,
      2015,
      2020,
      2025,
    ],
  },
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004019366",
        "cdTab": "2020i_43",
        "cdCat01": "0",
        "cdCat02": "2",
        "cdCat03": "1",
        "cdCat04": "02",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004019366"
      },
      "reason": "社会・人口統計体系の未婚者割合は、配偶関係「不詳」を含む人口で割るため、不詳の多い大都市ほど低く出る。国勢調査の不詳補完値に置き換える。同じ表の男30〜34歳・女25〜29歳は、社人研「人口統計資料集」表12-36と47都道府県で一致 (2026-12-22)。",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004031931",
        "cdTab": "2020_43",
        "cdCat01": "0",
        "cdCat02": "2",
        "cdCat03": "1",
        "cdCat04": "02",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004031931"
      },
      "reason": "社会・人口統計体系の未婚者割合は、配偶関係「不詳」を含む人口で割るため、不詳の多い大都市ほど低く出る。国勢調査の不詳補完値に置き換える。2025年と同じ方法で作り直した遡及集計を使う (2026-12-22)。",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2025
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004066272",
        "cdTab": "2025_43",
        "cdCat01": "0",
        "cdCat02": "2",
        "cdCat03": "1",
        "cdCat04": "02",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004066272"
      },
      "reason": "社会・人口統計体系の未婚者割合は、配偶関係「不詳」を含む人口で割るため、不詳の多い大都市ほど低く出る。国勢調査の不詳補完値に置き換える。令和7年国勢調査の公表値 (2026-12-22)。",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004031931",
        "cdCat01": "0",
        "cdCat02": "2",
        "cdCat03": "1",
        "cdCat04": "02",
        "cdTab": "2020_43",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004031931"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004019366",
        "cdCat01": "0",
        "cdCat02": "2",
        "cdCat03": "1",
        "cdCat04": "02",
        "cdTab": "2020i_43",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004019366"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": []
  }
};
