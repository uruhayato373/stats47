import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const averageJobTenure: MetricConfig = {
  "key": "average-job-tenure",
  "title": "平均勤続年数",
  "subtitle": "一般労働者",
  "description": "賃金構造基本統計調査における一般労働者 (短時間労働者を除く) の平均勤続年数。企業規模10人以上・産業計・男女計・年齢計。",
  "note": "年齢計の平均で、年齢構成の違いが勤続年数に影響する。短時間労働者は含まない。2020年に推計の方法が変わったため、2019年以前と2020年以降をそのまま比べられない。",
  "unit": "年",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003426933",
    // 2021・2022 年は 02、2020・2023 年は 34 に入っている (同じ表の中で年によって表章項目コードが違う)。
    "cdTab": "02,34",
    "cdCat01": "01",
    "cdCat02": "01",
    "cdCat03": "01",
    "cdCat04": "01",
    "displayName": "賃金構造基本統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003426933",
  },
  "supplementalSources": [
    {
      "years": [
        2010,
        2011,
        2012,
        2013,
        2014,
        2015,
        2016,
        2017,
        2018,
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003084609",
        "cdTab": "34",
        "cdCat01": "01",
        "cdCat02": "01",
        "cdCat03": "01",
        "cdCat04": "01",
        "displayName": "賃金構造基本統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003084609"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 2010,
    "to": 2023
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};
