import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const giniCoefficientDisposableIncome: MetricConfig = {
  "key": "gini-coefficient-disposable-income",
  "title": "等価可処分所得ジニ係数",
  "subtitle": "総世帯・OECD新基準準拠",
  "description": "全国家計構造調査の所得資産集計体系による、県内の等価可処分所得の分布の不均等度です。世帯の所得を世帯人員の平方根で調整し、世帯員ベースで計算しています。",
  "note": "2019年と2024年の調査で、いずれも調査年の10月までの1年間の可処分所得。資産の系列とは有効集計世帯が異なるため、同一回答世帯における差ではありません。県の係数の平均を全国値とはしません。",
  "source": {
    "kind": "estat",
    "statsDataId": "0003440743",
    "cdTab": "25-2019",
    "cdCat01": "1",
    "displayName": "2019年全国家計構造調査（年間収入・資産分布等、第7-6表）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003440743"
  },
  "entities": [
    "prefecture"
  ],
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
        "statsDataId": "0004056256",
        "cdTab": "25-2024",
        "cdCat01": "1",
        "displayName": "2024年全国家計構造調査（年間収入・資産分布等、第7-6表）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004056256"
      },
      "reason": "2024年の値は別の統計表に収録されている。2019年の表と同じ第7-6表で、等価可処分所得（OECD新基準準拠）の区分も同じ（2026-12-25 確認）。"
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
