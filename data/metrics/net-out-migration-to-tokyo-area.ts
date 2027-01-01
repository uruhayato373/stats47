import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const netOutMigrationToTokyoArea: MetricConfig = {
  "key": "net-out-migration-to-tokyo-area",
  "title": "東京圏への転出超過数",
  "description": "東京圏 (埼玉・千葉・東京・神奈川) へ転出した人の数から、東京圏から転入した人の数を引いた数。プラスは東京圏へ出ていく人の方が多いことを示す。",
  "note": "住民基本台帳に基づく届出を集計したもの。日本人と外国人の合計。東京圏の1都3県の値は、圏内のほかの都県との間の差し引き。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003419949",
    "cdTab": "04",
    "cdCat01": "51000",
    "cdCat02": "000",
    "cdCat03": "0",
    "cdCat04": "60000",
    "displayName": "住民基本台帳人口移動報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003419949"
  },
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003405394",
        "cdCat01": "51000",
        "cdCat02": "000",
        "cdCat03": "0",
        "cdCat04": "60000",
        "cdTab": "04",
        "displayName": "住民基本台帳人口移動報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003405394"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003461895",
        "cdCat01": "51000",
        "cdCat02": "0",
        "cdCat03": "60000",
        "cdCat04": "000",
        "cdTab": "04",
        "displayName": "住民基本台帳人口移動報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003461895"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "resident-registry-migration-report",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2018,
    "to": 2025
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
