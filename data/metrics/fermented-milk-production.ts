import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fermentedMilkProduction: MetricConfig = {
  "key": "fermented-milk-production",
  "title": "はっ酵乳(ヨーグルト)の生産量",
  "description": "乳を乳酸菌などで発酵させた、ヨーグルトなどの生産量。",
  "note": "工場がある県に数える。",
  "unit": "kl",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003284049",
    "cdCat01": "150",
    "displayName": "牛乳乳製品統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003284049"
  },
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001879796",
        "cdCat02": "006",
        "areaTables": "milk-production",
        "displayName": "牛乳乳製品統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001879796"
      },
      "reason": "県ごとに分かれた累年の表から、主出典の表に無い年を補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "milk-dairy-statistics",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1985,
    "to": 2018
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
