import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nursingHomeDeathRate: MetricConfig = {
  "key": "nursing-home-death-rate",
  "title": "老人ホームで亡くなった人の割合",
  "description": "亡くなった人のうち、死亡した場所が「老人ホーム」だった人の割合。",
  "note": "亡くなった人の住所がある都道府県で数えた、日本人についての割合。厚生労働省の死亡診断書記入マニュアルでは、老人ホームは養護老人ホーム・特別養護老人ホーム・軽費老人ホーム・有料老人ホームを指す。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411653",
    "cdTab": "10350",
    "cdCat01": "001500",
    "displayName": "人口動態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411653"
  },
  "denominator": "none",
  "surveyId": "vital-statistics",
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [1995, 2000, 2004],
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
    "years": [1995, 2000, 2004, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024]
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
