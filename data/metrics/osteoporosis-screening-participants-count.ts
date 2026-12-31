import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const osteoporosisScreeningParticipantsCount: MetricConfig = {
  "key": "osteoporosis-screening-participants-count",
  "title": "女性の骨粗しょう症検診の受診者数",
  "description": "市区町村が実施した骨粗鬆症検診を受診した女性の数。",
  "note": "年度ごとの集計。市区町村が健康増進事業として行う女性向けの検診（40〜70歳の5歳刻みが対象）の集計で、職場や医療機関で個別に受けた検査は含まない。2022年度は表に高知県の計数がないため、高知県を含まない。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004064885",
    "cdTab": "400",
    "cdCat02": "020",
    "cdCat03": "000000",
    "cdCat01": "100",
    "displayName": "地域保健・健康増進事業報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004064885"
  },
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004044930",
        "cdTab": "400",
        "cdCat01": "100",
        "cdCat02": "020",
        "cdCat03": "000000",
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004044930"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004027888",
        "cdTab": "400",
        "cdCat01": "100",
        "cdCat02": "020",
        "cdCat03": "000000",
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004027888"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "surveyId": "regional-health-promotion-report",
  "entities": ["prefecture", "city"],
  "years": {
    "from": 2020,
    "to": 2022
  },
  "yearFormat": "fiscal",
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
};
