import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const divorceRateWifeUnder30: MetricConfig = {
  "key": "divorce-rate-wife-under-30",
  "title": "30歳未満で離婚した妻の割合",
  "description": "離婚した妻のうち、離婚届を出したときの年齢が30歳未満だった人の割合。",
  "note": "日本における日本人の離婚届を、夫の住所がある都道府県で数える。若い人が多い県ほど高くなりやすい。年齢不詳は分母に含む。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411958",
    "cdCat02": "00110",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "00290",
        "00300",
        "00310",
        "00320",
        "00330",
        "00340",
        "00350",
        "00360",
        "00370",
        "00380",
        "00390",
        "00400",
        "00410",
        "00420"
      ],
      "denominatorCodes": [
        "00100"
      ]
    },
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411958"
  },
  "denominator": "none",
  "surveyId": "vital-statistics",
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [1998, 2008],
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
    "years": [1998, 2008, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024]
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
