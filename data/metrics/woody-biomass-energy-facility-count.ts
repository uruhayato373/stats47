import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const woodyBiomassEnergyFacilityCount: MetricConfig = {
  "key": "woody-biomass-energy-facility-count",
  "title": "木質バイオマスを燃料に使う事業所の数",
  "description": "木質バイオマスを使う発電機やボイラーを持つ事業所の数。",
  "note": "木質バイオマスを発電機やボイラーで使う事業所が対象。家庭の薪ストーブなどは含まない。",
  "unit": "事業所",
  "category": "energy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003223347",
    "cdTab": "03",
    "cdCat01": "100",
    "displayName": "木質バイオマスエネルギー利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003223347"
  },
  "denominator": "none",
  "surveyId": "woody-biomass-energy-survey",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003223346",
        "cdTab": "03",
        "cdCat01": "100",
        "displayName": "木質バイオマスエネルギー利用動向調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003223346"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年より後の事業所数の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2016
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
