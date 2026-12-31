import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const themeParkIndustrySalesPerEstablishment: MetricConfig = {
  "key": "theme-park-industry-sales-per-establishment",
  "title": "遊園地・テーマパーク・公園の1事業所当たりの年間売上高",
  "description": "公園、遊園地・テーマパークを主な業務とする事業所の、1事業所当たりの年間売上高。",
  "note": "対象は公園、遊園地・テーマパークを主な業務にしている事業所。ほかの業種の事業所が副業として行う分は含まない。事業所の所在地で集計した。事業所の数が少ない県は、大きな事業所1つで値が大きく変わる。",
  "unit": "万円",
  "category": "tourism",
  "source": {
    "kind": "estat",
    "statsDataId": "0003063375",
    "cdCat01": "0010020",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "特定サービス産業実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003063375"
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
        "statsDataId": "0003119307",
        "cdCat01": "0010020",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "特定サービス産業実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003119307"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "2014年以降の調査の県別の表は値が伏せられた県が多く、順位が付けられる25県に届かない"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2009,
      2013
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
    "isCalculated": false
  },
  "isActive": true
};
