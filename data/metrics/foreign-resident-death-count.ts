import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignResidentDeathCount: MetricConfig = {
  "key": "foreign-resident-death-count",
  "title": "日本にいる外国人の死亡者数",
  "description": "日本で亡くなった外国籍の住民の数。",
  "note": "対象は日本にいる外国人で、日本人の出生・死亡などとは別に集計されたもの。住所がある都道府県で数える。年齢や国籍の構成の違いは調整していない。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003458106",
    "cdCat01": "120",
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003458106"
  },
  "denominator": "none",
  "surveyId": "vital-statistics",
  "supplementalSources": [
    {
      "years": [1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "厚生労働省「人口動態統計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450013",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
    {
      "years": [
        2014,
        2015,
        2016,
        2017,
        2018,
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411772",
        "cdCat01": "00100",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411772"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": ["prefecture", "city"],
  "years": {
    "from": 1992,
    "to": 2024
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
