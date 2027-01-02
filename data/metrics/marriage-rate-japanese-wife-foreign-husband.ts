import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const marriageRateJapaneseWifeForeignHusband: MetricConfig = {
  "key": "marriage-rate-japanese-wife-foreign-husband",
  "title": "夫が外国人の結婚の割合",
  "description": "婚姻件数のうち、妻が日本人で夫が外国人の婚姻の割合。",
  "note": "分母は夫妻とも日本人の婚姻と、夫妻の一方が外国人の婚姻の合計。夫妻とも外国人の婚姻は含まれない。件数が一けたの県もあり、数件の差で割合が動く。2020年の秋田県は該当する婚姻がなく、値を載せていない。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411851",
    "cdTab": "10270",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "00250"
      ],
      "denominatorCodes": [
        "00100"
      ]
    },
    "displayName": "人口動態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411851"
  },
  "denominator": "none",
  "surveyId": "vital-statistics",
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [1975, 1985, 1995, 2000, 2005, 2010],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "厚生労働省「人口動態統計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450013",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "years": [1975, 1985, 1995, 2000, 2005, 2010, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
