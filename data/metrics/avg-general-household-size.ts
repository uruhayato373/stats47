import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const avgGeneralHouseholdSize: MetricConfig = {
  "isActive": true,
  "key": "avg-general-household-size",
  "title": "一般世帯平均人員数",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "cdCat01": "A710211",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "supplementalSources": [
    {
      "years": [
        1960
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003408175",
        "cdCat01": "110",
        "cdTab": "1390",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003408175"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1970
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003408175",
        "cdCat01": "110",
        "cdTab": "1390",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003408175"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1975
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003408175",
        "cdCat01": "110",
        "cdTab": "1390",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003408175"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [2025],
      "source": {
        "kind": "estat",
        "statsDataId": "0004065949",
        "cdCat01": "0",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004065949"
      },
      "reason": "主出典にまだ無い年を、元の調査の同じ項目の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": "all",
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": []
  }
};
