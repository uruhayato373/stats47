import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nuclearFamilyHouseholdsRatio: MetricConfig = {
  "key": "nuclear-family-households-ratio",
  "title": "核家族世帯割合",
  "description": "一般世帯に占める、夫婦のみ・夫婦と子・ひとり親と子からなる核家族世帯の割合。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010201",
    "cdCat01": "#A06202",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "years": [
      1980,
      1985,
      1990,
      1995,
      2000,
      2005,
      2010,
      2015,
      2020,
      2025,
    ],
  },
  "supplementalSources": [
    {
      "years": [2025],
      "source": {
        "kind": "estat",
        "statsDataId": "0004065865",
        "cdTab": "2025_16",
        "cdCat01": "0",
        "cdCat02": "00",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "11",
          ],
          "denominatorCodes": [
            "0",
          ],
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004065865",
      },
      "reason": "社会・人口統計体系に令和7年国勢調査（2026-09-29公表）が未反映のため、国勢調査の表（0004065865）から直接取る。一般世帯数に占める核家族世帯の割合。分子と分母は同じ表の世帯の家族類型（小数1桁に丸める）。2020年は旧表 0003445105 の同じ定義と47都道府県の全値が社会・人口統計体系と一致することを確認済み (2026-12-17)。市区町村も同じ表で補う。2020年は旧表の比と社会・人口統計体系の市区町村 1,909 件が小数第2位まで一致し、2025年は1,913件すべてに値がある (2026-12-26)。",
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
    "decimalPlaces": 2,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};
