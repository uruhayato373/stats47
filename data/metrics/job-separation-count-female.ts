import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const jobSeparationCountFemale: MetricConfig = {
  "key": "job-separation-count-female",
  "title": "1年間に離職した人の数",
  "subtitle": "女性",
  "description": "1年間に事業所を離れた女性常用労働者の数。",
  "note": "常用労働者が5人以上の事業所の抽出調査の推計値で、事業所がある都道府県で数える。県ごとの値は年による変動が大きい。",
  "unit": "千人",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003376376",
    "cdCat01": "S100",
    "cdCat02": "120",
    "displayName": "雇用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003376376"
  },
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003377215",
        "cdCat01": "100",
        "cdCat02": "100",
        "cdCat03": "120",
        "cdCat04": "100",
        "cdTab": "170",
        "displayName": "雇用動向調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003377215"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003377215",
        "cdCat01": "100",
        "cdCat02": "100",
        "cdCat03": "120",
        "cdCat04": "100",
        "cdTab": "170",
        "displayName": "雇用動向調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003377215"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "employment-trends-survey",
  "seriesEnd": {
    "lastYear": 2021,
    "reason": "e-Stat のデータベースに2021年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2021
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "千人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
