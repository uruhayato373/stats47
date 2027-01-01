import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const redBlackPineTimberOutputValue: MetricConfig = {
  "key": "red-black-pine-timber-output-value",
  "title": "あかまつ・くろまつの木材産出額",
  "description": "あかまつ・くろまつの丸太などの生産額を都道府県別に比較する。",
  "note": "2024年1〜12月の林業産出額の確報（消費税込み）。木材生産（針葉樹）の内数。生産額であり、付加価値や所得ではない。1,000万円単位の公表値で、500万円に満たない県は0になり、秘匿または生産の無い県は値が無い。県別の表は、パルプ工場へ直接入る素材や輸出する丸太などを含まないため、47県の合計は全国の産出額と一致しない。",
  "unit": "千万円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004049367",
    "cdCat02": "1008",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "林業産出額",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004049367"
  },
  "denominator": "none",
  "surveyId": "forestry-output-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2024,
    "to": 2024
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
  "isActive": true
};
