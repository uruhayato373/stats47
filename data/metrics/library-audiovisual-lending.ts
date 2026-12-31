import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const libraryAudiovisualLending: MetricConfig = {
  "key": "library-audiovisual-lending",
  "title": "図書館の視聴覚資料の貸出点数",
  "description": "図書館が貸し出した映像・音声などの視聴覚資料の数。",
  "note": "図書館法上の図書館と同種の施設が対象。調査の前年度1年間の実績。",
  "unit": "点",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348634",
    "cdCat01": "110",
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348634"
  },
  "denominator": "none",
  "surveyId": "social-education-survey",
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003079848",
        "cdCat02": "110",
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079848"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003021416",
        "cdCat02": "110",
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003021416"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2010,
      2014
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
        "unit": "点/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
