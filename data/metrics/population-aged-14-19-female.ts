import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const populationAged1419Female: MetricConfig = {
  "key": "population-aged-14-19-female",
  "title": "14～19歳人口",
  "subtitle": "女",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "cdCat01": "A141202",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0000020201",
    "cdCat01": "A141202",
    "displayName": "社会・人口統計体系（市区町村データ・廃置分合処理済）",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "years": [
      1980,
      1985,
      1990,
      1995,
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
      2024,
      2025
    ]
  },
  "supplementalSources": [
    {
      "years": [2025],
      "source": {
        "kind": "estat",
        "statsDataId": "0004065943",
        "cdTab": "2025_01",
        "cdCat01": "0",
        "cdCat02": "2",
        "axisSum": { "axis": "cat03", "codes": ["015", "016", "017", "018", "019", "020"] },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004065943",
      },
      "reason": "社会・人口統計体系に令和7年国勢調査（2026-09-29公表）が未反映のため、国勢調査の表（0004065943）から直接取る (cat03 の 6 コードを合算)。2020年は旧表 0003445139 の同じ分類で社会・人口統計体系の値と市区町村 1909/1911 一致を確認済み (2026-12-17)。残りは 2020年が 0 で表が「-」の 1 地域と浜松市天竜区 (22140) の 1 地域 (2020年の表に同じコードが無い)。2025年の表で「-」(該当なし) の 3 地域は欠測になる。",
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
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};
