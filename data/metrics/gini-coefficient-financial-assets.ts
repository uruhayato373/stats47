import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const giniCoefficientFinancialAssets: MetricConfig = {
  "key": "gini-coefficient-financial-assets",
  "title": "等価金融資産残高ジニ係数",
  "subtitle": "総世帯・貯蓄現在高",
  "description": "全国家計構造調査の所得資産集計体系による、県内の等価金融資産残高の分布の不均等度です。世帯の金融資産を世帯人員の平方根で調整し、世帯員ベースで計算しています。",
  "note": "2019年と2024年の10月末の貯蓄現在高で、負債控除前の値です。所得の系列とは有効集計世帯が異なり、両係数の差を同一標本上の資産の効果とは解釈できません。県の係数の平均を全国値とはしません。",
  "source": {
    "kind": "estat",
    "statsDataId": "0003440696",
    "cdTab": "25-2019",
    "cdCat01": "2",
    "displayName": "2019年全国家計構造調査（年間収入・資産分布等、第7-26表）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003440696"
  },
  "entities": [
    "prefecture"
  ],
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "years": {
    "from": 2019,
    "to": 2024
  },
  "supplementalSources": [
    {
      "years": [2024],
      "source": {
        "kind": "estat",
        "statsDataId": "0004056201",
        "cdTab": "25-2024",
        "cdCat01": "2",
        "displayName": "2024年全国家計構造調査（年間収入・資産分布等、第7-26表）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004056201"
      },
      "reason": "2024年の値は別の統計表に収録されている。2019年の表と同じ第7-26表で、等価金融資産残高（貯蓄現在高）の区分も同じ（2026-12-25 確認）。"
    }
  ],
  "yearFormat": "calendar",
  "unit": "指数",
  "category": "economy",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 3
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
