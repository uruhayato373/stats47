import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const cityResidentPopulationRatio: MetricConfig = {
  "key": "city-resident-population-ratio",
  "title": "市に住む人の割合",
  "description": "総人口のうち、町村ではなく市（東京都は区部を含む）に住んでいる人の割合。",
  "note": "市町村合併で町村が市に編入されると、人が移らなくても割合が上がる。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411193",
    "cdTab": "1090",
    "cdCat01": "110",
    "timeScope": "annual",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411193"
  },
  "supplementalSources": [
    {
      "years": [
        1920,
        1930,
        1940,
        1950,
        1960
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411193",
        "cdTab": "1090",
        "cdCat01": "110",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411193"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "census",
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに2015年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1920,
      1930,
      1940,
      1950,
      1960,
      1970,
      1980,
      1990,
      1995,
      2000,
      2005,
      2010,
      2015
    ]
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
