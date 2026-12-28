import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const inducedStillbirthRate: MetricConfig = {
  "key": "induced-stillbirth-rate",
  "title": "人工死産率",
  "subtitle": "出産数千当たり",
  "unit": "出産千対",
  "category": "socialsecurity",
  "description": "出産 (出生と妊娠満12週以後の死産の合計) 1,000に対する人工死産の数。人工死産は、胎児の母体内生存が確実なときに人工的な処置を加えて死産になったもので、母体保護法による妊娠満12週以後の人工妊娠中絶を含む。",
  "note": "件数の少ない県は年ごとの変動が大きい。妊娠満12週未満を含む人工妊娠中絶の件数は、衛生行政報告例が別の定義で集計している。率の高さは、医療や支援の良し悪しを単独では表さない。",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411801",
    "cdTab": "10230",
    "cdCat01": "00120",
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411801",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 2012,
    "to": 2024,
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};
