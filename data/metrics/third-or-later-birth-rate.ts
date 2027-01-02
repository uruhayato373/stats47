import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const thirdOrLaterBirthRate: MetricConfig = {
  "key": "third-or-later-birth-rate",
  "title": "出生数に占める第3子以降の割合",
  "description": "生まれた子のうち、母にとって3人目以降の子の割合。",
  "note": "日本における日本人が対象で、母の住所がある都道府県で数える。同じ母がこれまでに生んだ子の数で数え、死産は含まない。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411604",
    "cdTab": "10040",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "00130",
        "00140",
        "00150"
      ],
      "denominatorCodes": [
        "00100"
      ]
    },
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411604"
  },
  "denominator": "none",
  "surveyId": "vital-statistics",
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [1990, 2000, 2004, 2009],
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
    "years": [1990, 2000, 2004, 2009, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024]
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
  "isActive": true
};
