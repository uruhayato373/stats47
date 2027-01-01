import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const corporationEstimatedLandAssetValue: MetricConfig = {
  "key": "corporation-estimated-land-asset-value",
  "title": "企業が持つ土地の資産額（国の推計）",
  "description": "企業（金融機関を含む）が持つ土地を時価で評価した合計。",
  "note": "各年末時点の推計。1980〜1993年は古い基準の推計。",
  "unit": "億円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003393228",
    "valueScale": 10,
    "cdCat01": "14",
    "cdCat02": "12",
    "displayName": "国民経済計算",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003393228"
  },
  "denominator": "none",
  "surveyId": "national-accounts",
  "supplementalSources": [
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
        "cdCat01": "14",
        "cdCat02": "12",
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
    "from": 1980,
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
    "isCalculated": false
  },
  // corporate-sector-land-asset-value と取得元も値も同じなので公開しない (2027-01-01)
  "isActive": false
};
