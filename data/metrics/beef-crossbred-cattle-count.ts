import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const beefCrossbredCattleCount: MetricConfig = {
  "key": "beef-crossbred-cattle-count",
  "title": "交雑種の肉用牛の飼養頭数",
  "description": "肉用を目的に飼う牛のうち、乳用種と肉用種をかけ合わせた交雑種の頭数。",
  "note": "調査年の2月1日現在。統計の分類では乳用種の内訳に入る。丸めにより全国値と47県合計は一致しない場合がある。",
  "unit": "頭",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004047183",
    "cdCat02": "1034",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "畜産統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004047183"
  },
  "supplementalSources": [
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004041846",
        "cdCat02": "1034",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004041846"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002115655",
        "cdCat02": "1033",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002115655"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "livestock-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2025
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
  "isActive": true,
};
