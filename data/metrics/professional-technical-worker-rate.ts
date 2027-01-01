import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const professionalTechnicalWorkerRate: MetricConfig = {
  "key": "professional-technical-worker-rate",
  "title": "専門的・技術的職業に就く人の割合",
  "subtitle": "就業者に占める割合",
  "description": "15歳以上の就業者のうち、専門的・技術的職業従事者（医師・看護師・教員・技術者など）が占める割合。",
  "note": "住んでいる県で数える。分類不能の職業を含む就業者全体に対する割合。職業が不詳の人を補って計算した値ではない。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003410411",
    "timeScope": "annual",
    "cdTab": "2020_45",
    "cdCat01": "120",
    "cdCat02": "100",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003410411"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003450714",
    "cdCat01": "0",
    "cdCat02": "B",
    "cdTab": "2020_45",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450714"
  },
  "supplementalSources": [
    {
      "years": [
        1980,
        1985,
        1990,
        1995,
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410412",
        "cdTab": "2020_45",
        "cdCat01": "110",
        "cdCat02": "100",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410412"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      1980,
      1985,
      1990,
      1995,
      2000,
      2005,
      2010,
      2015,
      2020
    ]
  },
  "yearFormat": "calendar",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 1 },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "census",
  "isActive": true,
};
