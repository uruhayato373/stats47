import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const silkCocoonMutualAidPayoutAmount: MetricConfig = {
  "key": "silk-cocoon-mutual-aid-payout-amount",
  "title": "繭の共済で支払われた共済金",
  "description": "繭の被害に対して支払われた畑作物共済の共済金の総額。",
  "note": "加入する農家がある県だけの値。畑作物共済（畑作物の収穫量の減少に共済金を支払う農業の公的な保険）の集計。産年（収穫の年）ごとの値。",
  "unit": "万円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001918664",
    "cdCat02": "014",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name",
      "coverage": {"missing": ["北海道", "青森県", "秋田県", "茨城県", "東京都", "神奈川県", "新潟県", "富山県", "石川県", "福井県", "山梨県", "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県", "鳥取県", "島根県", "岡山県", "広島県", "山口県", "徳島県", "香川県", "高知県", "福岡県", "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県"]}
    },
    "valueScale": 0.0001,
    "displayName": "畑作物共済統計表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001918664"
  },
  "denominator": "none",
  "surveyId": "field-crop-mutual-aid-statistics",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001793435",
        "cdCat01": "017",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name",
          "coverage": {"missing": ["北海道", "青森県", "秋田県", "茨城県", "東京都", "神奈川県", "新潟県", "富山県", "石川県", "福井県", "山梨県", "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県", "鳥取県", "島根県", "岡山県", "広島県", "山口県", "徳島県", "香川県", "高知県", "福岡県", "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県"]}
        },
        "displayName": "畑作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001793435"
      },
      "valueScale": 0.0001,
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003366402",
        "cdCat01": "400",
        "cdCat02": "240",
        "cdCat03": "100",
        "displayName": "畑作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003366402"
      },
      "valueScale": 0.0001,
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003366402",
        "cdCat01": "400",
        "cdCat02": "240",
        "cdCat03": "100",
        "displayName": "畑作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003366402"
      },
      "valueScale": 0.0001,
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003366402",
        "cdCat01": "400",
        "cdCat02": "240",
        "cdCat03": "100",
        "displayName": "畑作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003366402"
      },
      "valueScale": 0.0001,
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2014,
      2015,
      2016,
      2017,
      2018
    ]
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
  "isActive": true
};
