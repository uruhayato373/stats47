import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryHouseholdSexAge: MetricConfig = {
  "key": "fishery-household-sex-age",
  "title": "漁業世帯員数（性別計・年齢計）",
  "note": "内陸県は調査対象外（0で表示）",
  "unit": "人",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003262280",
    "cdCat01": "11",
    "cdCat02": "11",
    "displayName": "漁業世帯員数（性別計・年齢計）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003262280",
  },
  "entities": [
    "prefecture",
  ],
  "supplementalSources": [
    {
      "years": [1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999, 2000, 2001, 2002],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "農林水産省「漁業構造動態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500213",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "from": 1991,
    "to": 2003
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "isActive": true,
};
