import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const onlineFinancialTransactionUserRate: MetricConfig = {
  "key": "online-financial-transaction-user-rate",
  "title": "ネットで金融取引をする人の割合",
  "description": "通信利用動向調査で、過去1年間の利用機能・目的に「金融取引」を挙げたインターネット利用者の割合。複数回答。",
  "note": "標本調査。2016年の県ごとの回答は307〜1178人で、差の小さい順位は入れ替わりうる。分母は過去1年間にインターネットを利用した6歳以上の人。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003162600",
    "cdTab": "00100",
    "cdCat01": "460",
    "areaAxis": {
      "axis": "cat04",
      "scheme": "name"
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003162600"
  },
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003163235",
        "cdCat01": "460",
        "cdCat09": "100",
        "cdTab": "00100",
        "areaAxis": {
          "axis": "cat04",
          "scheme": "name"
        },
        "displayName": "通信利用動向調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003163235"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2016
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
