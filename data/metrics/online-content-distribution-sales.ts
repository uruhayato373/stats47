import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const onlineContentDistributionSales: MetricConfig = {
  "key": "online-content-distribution-sales",
  "title": "インターネットのコンテンツ配信の年間売上高",
  "description": "インターネット附随サービス業の事業所の、映像・音楽などをインターネットで配信する業務の年間売上高。",
  "note": "インターネット附随サービス業を主な業務にしている事業所の分だけを数えた。ほかの業種の事業所が扱う分は含まない。事業所の所在地で集計した。",
  "unit": "百万円",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003132295",
    "cdCat01": "0107000",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "特定サービス産業実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003132295"
  },
  "supplementalSources": [
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003104101",
        "cdCat01": "0107000",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "特定サービス産業実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003104101"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "specified-service-industries-survey",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "2018年の調査の県別の表は値が伏せられた県が多く、順位が付けられる25県に届かない"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2014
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
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
