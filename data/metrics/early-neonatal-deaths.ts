import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const earlyNeonatalDeaths: MetricConfig = {
  "key": "early-neonatal-deaths",
  "title": "早期新生児死亡数",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "cdCat01": "A4272",
    "displayName": "人口動態統計",
    "url": "https://www.mhlw.go.jp/toukei/list/81-1.html",
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003411564",
    "cdCat01": "190",
    "displayName": "人口動態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411564",
  },
  "entities": ["prefecture", "city"],
  "years": {
    "years": [
      1980,
      1985,
      1990,
      1995,
      1996,
      1997,
      1998,
      1999,
      2000,
      2001,
      2002,
      2003,
      2004,
      2005,
      2006,
      2007,
      2008,
      2009,
      2010,
      2011,
      2012,
      2013,
      2014,
      2015,
      2016,
      2017,
      2018,
      2019,
      2020,
      2021,
      2022,
      2023,
      2024
    ]
  },
  "supplementalSources": [
    {
      "years": [2024],
      "entities": ["prefecture"],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411562",
        "cdCat01": "00260",
        "displayName": "人口動態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411562",
      },
      "reason": "社会・人口統計体系に2024年の値が未反映のため、人口動態調査 確定数 (0003411562・都道府県別にみた人口動態総覧) の「早期新生児死亡」から直接取る。2014〜2023年は47都道府県の全セルが社会・人口統計体系の値と一致することを確認済み (2026-12-17。早期新生児死亡のみ、一致しなかった3セル (2014年島根・2018年佐賀・2022年秋田) は、人口動態調査が「-」(該当なし)、社会・人口統計体系が 0 と載せた違いで、値の意味は同じ)",
    },
    {
      "years": [
        1980
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411827",
        "cdCat01": "00120",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411827"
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
        "statsDataId": "0003411827",
        "cdCat01": "00120",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411827"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "statsDataId": "0003411827",
        "cdCat01": "00120",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411827"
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
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": { "kind": "population", "per": 100000 },
        "unit": "人/10万人",
        "decimalPlaces": 1,
      },
      {
        "denominator": { "kind": "area", "per": 100 },
        "unit": "人/100km²",
        "decimalPlaces": 2,
      },
    ],
  },
  "isActive": true,
};
