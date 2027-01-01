import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const themeParkIndustryOperatingExpenses: MetricConfig = {
  "key": "theme-park-industry-operating-expenses",
  "title": "遊園地・テーマパーク・公園の年間営業費用",
  "description": "公園、遊園地・テーマパークを主な業務とする事業所が、1年間の営業に使った費用の合計。",
  "note": "対象は公園、遊園地・テーマパークを主な業務にしている事業所。事業所の所在地で集計した。",
  "unit": "百万円",
  "category": "tourism",
  "source": {
    "kind": "estat",
    "statsDataId": "0003063382",
    "cdCat01": "0020010",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "特定サービス産業実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003063382"
  },
  "denominator": "none",
  "surveyId": "specified-service-industries-survey",
  "supplementalSources": [
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003119332",
        "cdCat01": "0020010",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "特定サービス産業実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003119332"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003082365",
        "cdCat01": "0020010",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "特定サービス産業実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003082365"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003132886",
        "cdCat01": "0020010",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "特定サービス産業実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003132886"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "2014年以降の調査の県別の表は値が伏せられた県が多く、順位が付けられる25県に届かない"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2009,
      2010,
      2013,
      2014
    ]
  },
  "yearFormat": "calendar",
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
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
