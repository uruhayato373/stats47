import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const financeInsuranceCorporationLandArea: MetricConfig = {
  "key": "finance-insurance-corporation-land-area",
  "title": "金融業・保険業の法人が所有する土地の面積",
  "description": "業種が金融業・保険業の法人が所有している土地の面積。",
  "note": "土地がある都道府県で数えた値で、法人の本社がどこにあるかは問わない。標本調査にもとづく推計値で、国と地方公共団体は含まない。",
  "unit": "m²",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003185091",
    "cdCat01": "100",
    "cdCat02": "J00",
    "displayName": "法人土地・建物基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003185091"
  },
  "supplementalSources": [
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003185130",
        "cdCat01": "100",
        "cdCat02": "J00",
        "cdTab": "120",
        "displayName": "法人土地・建物基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003185130"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "corporate-land-building-survey",
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースに、法人土地・建物基本調査の2013年より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2013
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
