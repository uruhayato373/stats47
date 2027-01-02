import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const textileExcludingApparelManufacturingEstablishments30299Employees: MetricConfig = {
  "key": "textile-excluding-apparel-manufacturing-establishments-30-299-employees",
  "title": "繊維工業（衣服などを除く）の事業所数",
  "subtitle": "2007年までの旧分類・従業者30〜299人",
  "description": "工業統計調査で、旧分類の産業中分類「繊維工業（衣服、その他の繊維製品を除く）」の事業所のうち、従業者が30〜299人の事業所の数。",
  "note": "2008年の日本標準産業分類の改定より前の区分による値で、2008年からの産業中分類とはそのまま比べられない。従業者4人以上の事業所の値。市区町村の値は調査当時の区域で、その後の合併は反映していない。",
  "unit": "事業所",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003014158",
    "cdCat01": "010010000",
    "cdCat02": "11",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003014158"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003014159",
    "cdCat01": "010010000",
    "cdCat02": "11",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003014159"
  },
  "surveyId": "industrial-statistics",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2007
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
  "supplementalSources": [
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014159",
        "cdCat01": "010010000",
        "cdCat02": "11",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014159"
      },
      "reason": "主出典の表に無い年の市区町村の値を、同じ項目を同じ定義で載せた別の回の市区町村の表から補う",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014158",
        "cdCat01": "010010000",
        "cdCat02": "11",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014158"
      },
      "reason": "市区町村の表に産業別の行が無い政令指定都市と東京特別区部の値を、都道府県と政令指定都市の表から補う",
      "entities": [
        "city"
      ]
    }
  ]
};
