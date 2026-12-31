import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const rubberProductsManufacturingValueAdded: MetricConfig = {
  "key": "rubber-products-manufacturing-value-added",
  "title": "ゴム製品製造業の付加価値額",
  "description": "経済構造実態調査の製造業事業所調査で、産業中分類「ゴム製品製造業」に当たる事業所 (タイヤ・チューブ、ゴムベルト、ゴムホースなど) の1年間の付加価値額 (出荷額などから原材料費などを差し引いた金額。従業者29人以下の事業所は粗付加価値額) を都道府県ごとに合計した値。",
  "note": "各年の1年間の実績。個人経営の事業所は含まない。2024年は、高知県は該当する事業所が無いため値が無い。愛媛県・沖縄県は秘匿のため値を載せていない。",
  "unit": "百万円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0004068336",
    "cdCat01": "000004010060",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "compound-name",
      "separator": "_",
      "fields": [
        "time",
        "year",
        "class",
        "className",
        "area",
        "areaName"
      ],
      "classCode": "19"
    },
    "displayName": "経済構造実態調査（製造業事業所調査）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004068336"
  },
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048581",
        "cdCat01": "000004010060",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "compound-name",
          "separator": "_",
          "fields": [
            "time",
            "year",
            "class",
            "className",
            "area",
            "areaName"
          ],
          "classCode": "19"
        },
        "displayName": "経済構造実態調査（製造業事業所調査）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048581"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004028801",
        "cdCat01": "000004010060",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "compound-name",
          "separator": "_",
          "fields": [
            "time",
            "year",
            "class",
            "className",
            "area",
            "areaName"
          ],
          "classCode": "19"
        },
        "displayName": "経済構造実態調査（製造業事業所調査）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004028801"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004035171",
        "cdCat01": "000004010060",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "compound-name",
          "separator": "_",
          "fields": [
            "time",
            "year",
            "class",
            "className",
            "area",
            "areaName"
          ],
          "classCode": "19"
        },
        "displayName": "経済構造実態調査（製造業事業所調査）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004035171"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "economic-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2021,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 0.01,
    "decimalPlaces": 0,
    "displayUnit": "億円"
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
};
