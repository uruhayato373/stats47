import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const transportCommunicationExpenditureRatioMultiPersonHouseholds: MetricConfig = {
  "key": "transport-communication-expenditure-ratio-multi-person-households",
  "title": "交通・通信費割合",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010212",
    "cdCat01": "#L02417",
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
            "145",
          ],
          "denominatorCodes": [
            "059",
          ],
        },
        "displayName": "家計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002070003",
      },
      "areaRemap": "kakei-capital-city",
      "reason": "社会・人口統計体系に2025年の値が未反映のため、家計調査 年次の用途分類（総数・0002070003）の県庁所在市の値から直接取る。二人以上の世帯の消費支出に占める「交通・通信」の割合 (分子と分母は同じ表の用途分類。小数1桁に丸める)。2000〜2024年は47都道府県の全セルが社会・人口統計体系の値と一致することを確認済み (2026-12-17)。県庁所在市の値を都道府県コードへ写す (社会・人口統計体系と同じ扱い)。",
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
