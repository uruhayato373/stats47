import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const veryLargeRetailLocationCount: MetricConfig = {
  "key": "very-large-retail-location-count",
  "title": "売場面積1万㎡以上の大型商業施設の数",
  "description": "商業統計調査で、売場面積が1万平方メートル以上の大規模小売店舗の数。",
  "note": "大型のショッピングセンターや百貨店などの建物を1つと数える。",
  "unit": "店舗",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003152349",
    "cdCat01": "0010230",
    "cdCat02": "040000000",
    "cdCat03": "0010400",
    "cdCat04": "010000000",
    "displayName": "商業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003152349"
  },
  "supplementalSources": [
    {
      "years": [2004],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "経済産業省「商業統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550020",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014564",
        "cdCat01": "020010000",
        "cdCat02": "040000000",
        "cdCat03": "010000000",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014564"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "commercial-statistics",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに、2014年より後の商業統計調査の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2004, 2007, 2014]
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
        "unit": "店舗/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
