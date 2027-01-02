import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { EstatSource, MetricConfig } from "../../packages/data-configs/src/types";

/**
 * 経済構造実態調査 (製造業事業所調査) 地域編 0004068343。time・area 軸が無く、年・地域・産業は
 * cat02 の名称 `2024000000_2024_23211_豊田市_00_製造業計` に入っている。産業 00 (製造業計) だけを残す。
 * 表の単位は名称の【万円】(@unit は空) なので、既存の製造業の指標 (百万円) に合わせて 0.01 倍する。
 */
const source: EstatSource = {
  "kind": "estat",
  "statsDataId": "0004068343",
  "cdCat01": "000004080080",
  "areaAxis": {
    "axis": "cat02",
    "scheme": "compound-name",
    "separator": "_",
    "fields": ["time", "year", "area", "areaName", "class", "className"],
    "classCode": "00",
  },
  "valueScale": 0.01,
  "displayName": "経済構造実態調査（製造業事業所調査）",
  "url": "https://www.e-stat.go.jp/dbview?sid=0004068343",
};

export const manufacturingGrossValueAdded: MetricConfig = {
  "key": "manufacturing-gross-value-added",
  "title": "製造業の粗付加価値額",
  "subtitle": "総数",
  "description": "製造業の全事業所について、1年間の製造品出荷額等から原材料・燃料・電力の使用額等と内国消費税額等を差し引いた金額。減価償却費を差し引く前の値。",
  "note": "2025年経済構造実態調査（製造業事業所調査）の二次集計で、値は2024年1年間の実績。表の単位は万円で、百万円に換算している。秘匿の市区町村は値なしとして扱う。",
  "unit": "百万円",
  "category": "miningindustry",
  "surveyId": "economic-structure-survey",
  "source": source,
  // 市区町村の行も同じ表の同じ名称から取る (県と市区町村が 1 つの分類軸に並んでいる)
  "citySource": source,
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "from": 2024,
    "to": 2024,
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": { "kind": "population", "per": 100000 },
        "unit": "百万円/10万人",
        "decimalPlaces": 1,
      },
      {
        "denominator": { "kind": "area", "per": 100 },
        "unit": "百万円/100km²",
        "decimalPlaces": 2,
      },
    ],
  },
  "isActive": true,
};
