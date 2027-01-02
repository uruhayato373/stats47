import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const residentialLandAssetValue: MetricConfig = {
  "key": "residential-land-asset-value",
  "title": "宅地の資産額（民有地）",
  "description": "家計と企業が持つ宅地を時価で評価した資産額。",
  "note": "各年末時点の推計。国や地方公共団体などが持つ土地は含まない。1980〜1993年は古い基準 (平成12年基準) の推計。",
  "unit": "億円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003393228",
    "valueScale": 10,
    "cdCat01": "11",
    "cdCat02": "13",
    "displayName": "国民経済計算",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003393228"
  },
  "denominator": "none",
  "surveyId": "national-accounts",
  "supplementalSources": [
    {
      "years": [1969, 1970, 1971, 1972, 1973, 1974, 1975, 1976, 1977, 1978, 1979],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "内閣府「国民経済計算」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00100409",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
    {
      "years": [
        1980,
        1981,
        1982,
        1983,
        1984,
        1985,
        1986,
        1987,
        1988,
        1989,
        1990,
        1991,
        1992,
        1993
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003393649",
        "cdCat01": "11",
        "cdCat02": "13",
        "displayName": "国民経済計算",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003393649"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースの都道府県別の表は2014年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1969,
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
        "unit": "億円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
