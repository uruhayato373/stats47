import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nonSchoolEducationIndustrySales: MetricConfig = {
  "key": "non-school-education-industry-sales",
  "title": "学習塾・習い事などの売上高",
  "description": "経済構造実態調査で、都道府県内にある事業所のうち、産業大分類「教育、学習支援業」から学校教育を除いた事業所 (学習塾、教養・技能教授業、社会教育、職業・教育支援施設など)の売上（収入）金額を合計した値。",
  "note": "金額は調査した年の前の年1年間の実績で、年の表示は調査した年。大企業など一部を除き推計値。個人経営の事業所を含む。学校教育は事業所ごとの売上を調べていないため、幼稚園から大学までの収入は含まない。",
  "unit": "百万円",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0004071753",
    "cdTab": "02",
    "cdCat01": "O",
    "displayName": "経済構造実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004071753"
  },
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004011760",
        "cdTab": "02",
        "cdCat01": "15",
        "displayName": "経済構造実態調査（製造業事業所調査）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004011760"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004023622",
        "cdTab": "02",
        "cdCat01": "15",
        "displayName": "経済構造実態調査（製造業事業所調査）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004023622"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004040167",
        "cdTab": "02",
        "cdCat01": "17",
        "displayName": "経済構造実態調査（製造業事業所調査）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004040167"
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
    "from": 2022,
    "to": 2025
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
