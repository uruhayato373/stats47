import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const healthCareAttentionAfterCheckupRate: MetricConfig = {
  "key": "health-care-attention-after-checkup-rate",
  "title": "健診をきっかけに健康に気をつけるようになった人の割合",
  "description": "国民生活基礎調査で、健診や人間ドックを受けた20歳以上の人のうち、健康の管理に注意を払うようになったと答えた人の割合。",
  "note": "自分で答える抽出調査の推計値。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003136276",
    "cdTab": "1950",
    "cdCat02": "1",
    "cdCat03": "1",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "2"
      ],
      "denominatorCodes": [
        "1"
      ]
    },
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003136276"
  },
  "supplementalSources": [
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004052039",
        "cdCat01": "1",
        "cdCat03": "1",
        "cdTab": "3510",
        "axisRatio": {
          "axis": "cat02",
          "denominatorCodes": [
            "1"
          ],
          "numeratorCodes": [
            "2"
          ]
        },
        "areaAxis": {
          "axis": "cat04",
          "scheme": "name"
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004052039"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "comprehensive-living-conditions-survey",
  "seriesEnd": {
    "lastYear": 2007,
    "reason": "e-Stat のデータベースに2006年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2004,
      2007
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
