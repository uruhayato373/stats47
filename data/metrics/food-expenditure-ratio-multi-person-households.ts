import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foodExpenditureRatioMultiPersonHouseholds: MetricConfig = {
  "key": "food-expenditure-ratio-multi-person-households",
  "title": "食料費割合",
  "subtitle": "二人以上の世帯（社会・人口統計体系の指標）",
  "description": "二人以上の世帯の消費支出に占める食料費の割合。社会・人口統計体系の指標「#L02411 食料費割合（二人以上の世帯）」をそのまま使う。",
  "note": "同じ考え方の「エンゲル係数」(engel-coefficient、家計調査 年次表 0003348239 の県庁所在市・二人以上世帯の食料費÷消費支出) とは値が一致しない。2024年の47県の単純平均は本指標27.79％・エンゲル係数29.45％で、県ごとにも1.4〜2.3ポイントの差がある (2026-10-21 R2 の配信値で確認)。差の原因 (算定に使う期間・地域の範囲) は社会・人口統計体系の算定方法で未確認。記事ではどちらの系列かを書き、混ぜて比べない。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010212",
    "cdCat01": "#L02411",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 2000,
    "to": 2025,
  },
  "supplementalSources": [
    {
      "years": [2025],
      "source": {
        "kind": "estat",
        "statsDataId": "0002070003",
        "cdTab": "01",
        "cdCat02": "03",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "060",
          ],
          "denominatorCodes": [
            "059",
          ],
        },
        "displayName": "家計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002070003",
      },
      "areaRemap": "kakei-capital-city",
      "reason": "社会・人口統計体系に2025年の値が未反映のため、家計調査 年次の用途分類（総数・0002070003）の県庁所在市の値から直接取る。二人以上の世帯の消費支出に占める「食料」の割合 (分子と分母は同じ表の用途分類。小数1桁に丸める)。2000〜2024年は47都道府県の全セルが社会・人口統計体系の値と一致することを確認済み (2026-12-17)。県庁所在市の値を都道府県コードへ写す (社会・人口統計体系と同じ扱い)。",
    },
  ],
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
