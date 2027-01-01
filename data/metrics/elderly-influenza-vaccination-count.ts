import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const elderlyInfluenzaVaccinationCount: MetricConfig = {
  "key": "elderly-influenza-vaccination-count",
  "title": "65歳以上でインフルエンザの予防接種を受けた人数",
  "description": "市区町村が実施した定期の予防接種で、インフルエンザワクチンを接種した65歳以上の人の数。",
  "note": "年度ごとの集計。市区町村が実施した定期接種の人数で、対象外の人が自費などで受けた任意接種は含まない。持病などで対象になる60〜64歳の人は除いた。接種率ではなく人数のため、人口10万人当たりの値は高齢者の割合が高い県ほど高くなりやすい。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065671",
    "cdTab": "360",
    "cdCat01": "120",
    "cdCat02": "620",
    "cdCat03": "100",
    "displayName": "地域保健・健康増進事業報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065671"
  },
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004045045",
        "cdTab": "360",
        "cdCat01": "120",
        "cdCat02": "620",
        "cdCat03": "100",
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004045045"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004027810",
        "cdTab": "360",
        "cdCat01": "120",
        "cdCat02": "620",
        "cdCat03": "100",
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004027810"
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
