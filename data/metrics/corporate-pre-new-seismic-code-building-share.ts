import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const corporatePreNewSeismicCodeBuildingShare: MetricConfig = {
  "key": "corporate-pre-new-seismic-code-building-share",
  "title": "法人の建物のうち旧耐震の時期に建った割合",
  "description": "法人が所有する工場敷地以外の建物のうち、建築時期が1980年以前（昭和55年以前）の建物の割合（棟数）。",
  "note": "建物がある都道府県で数えた値で、法人の本社がどこにあるかは問わない。標本調査にもとづく推計値で、国と地方公共団体は含まない。1981年に建物の耐震基準が改められた。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003352044",
    "cdCat02": "000",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "110",
        "130",
        "140",
        "160"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "法人土地・建物基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003352044"
  },
  "denominator": "none",
  "surveyId": "corporate-land-building-survey",
  "supplementalSources": [
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003189680",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "110",
            "120",
            "130",
            "140"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "法人土地・建物基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003189680"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースに、法人土地・建物基本調査の2013年より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2013
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
