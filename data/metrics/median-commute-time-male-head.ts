import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const medianCommuteTimeMaleHead: MetricConfig = {
  "key": "median-commute-time-male-head",
  "title": "家計を支える男性の通勤時間の中央値",
  "description": "住宅・土地統計調査の家計を主に支える男性の雇用者の通勤時間の中位数。",
  "note": "標本調査の推計値。家計を主に支える人が雇用者 (会社員など) の主世帯が対象。通勤時間は片道。中位数は、短い順に並べたとき真ん中に来る値。2008・2013・2018年は、住宅以外の建物に住む世帯なども含む「普通世帯」の値。",
  "unit": "分",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021694",
    "cdCat01": "1",
    "cdCat02": "0",
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021694"
  },
  "supplementalSources": [
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003105496",
        "cdTab": "75",
        "cdCat01": "00000",
        "cdCat02": "00010",
        "cdCat03": "00000",
        "cdCat04": "00001",
        "cdCat05": "00011",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003105496"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003355544",
        "cdCat01": "1",
        "cdTab": "37-2018",
        "cdCat02": "0",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003355544"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003355544",
        "cdCat01": "1",
        "cdCat02": "0",
        "cdTab": "37-2018",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003355544"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [2008],
      "source": {
        "kind": "estat",
        "statsDataId": "0003009944",
        "cdCat01": "00",
        "cdCat03": "01",
        "cdCat04": "12",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003009944"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "entities": ["prefecture", "city"],
  "years": {"years": [2008, 2013, 2018, 2023]},
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
