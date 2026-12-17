import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const consumptionExpenditureMultiPersonHouseholdsPerMonth: MetricConfig = {
  "key": "consumption-expenditure-multi-person-households-per-month",
  "title": "消費支出",
  "subtitle": "1世帯当たり・1か月間・二人以上の世帯・1か月平均",
  "denominator": { "kind": "household", "per": 1 },
  "unit": "千円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010212",
    "cdCat01": "#L02211",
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
        "cdCat01": "059",
        "cdCat02": "03",
        "displayName": "家計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002070003",
      },
      "areaRemap": "kakei-capital-city",
      "valueScale": 0.001,
      "reason": "社会・人口統計体系に2025年の値が未反映のため、家計調査 年次の用途分類（総数・0002070003）の県庁所在市の値から直接取る。二人以上の世帯の消費支出 (円を千円へ換算)。2000〜2024年は47都道府県の全セルが社会・人口統計体系の値と一致することを確認済み (2026-12-17)。県庁所在市の値を都道府県コードへ写す (社会・人口統計体系と同じ扱い)。",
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
    "isCalculated": false
  },
  "note": "家計調査の都道府県庁所在市の値で、県全体の値ではありません。",
  "seoTitle": "消費支出のランキング｜県庁所在市の二人以上世帯の1か月平均",
  "seoDescription": "家計調査の二人以上世帯について、県庁所在市ごとの 1 世帯当たり 1 か月の消費支出を比較。各都市の値、対象年、出典と集計上の注意を確認できます。",
  "isActive": true,
};
