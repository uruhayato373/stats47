import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hassakuBearingTreeArea: MetricConfig = {
  "key": "hassaku-bearing-tree-area",
  "title": "はっさくの結果樹面積",
  "description": "作物統計調査の果樹の調査で、実をならせる樹齢に達したはっさくの樹が植わっている面積(結果樹面積)。",
  "note": "苗木など、まだ実をならせない若い樹の面積は含まない。主な産地の県だけを調べた年があり、その年は調べた県の中での順位になる。値が無い県は、該当が無いか公表されていない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003313861",
    "cdCat01": "100",
    "cdCat02": "0180",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003313861"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 2004,
    "reason": "e-Stat のデータベースに2004年より後の、ほぼ全ての県を調べてこの項目の値が25県以上ある表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {"years": [2006], "source": {"kind": "estat", "statsDataId": "0003022158", "cdCat01": "001", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003022158"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"},
    {"years": [2005], "source": {"kind": "estat", "statsDataId": "0003022350", "cdCat01": "001", "displayName": "作物統計調査", "url": "https://www.e-stat.go.jp/dbview?sid=0003022350"}, "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"}
  ],
  "years": {"years": [2003, 2004, 2005, 2006]},
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
