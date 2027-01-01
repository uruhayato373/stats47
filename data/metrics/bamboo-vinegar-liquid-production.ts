import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bambooVinegarLiquidProduction: MetricConfig = {
  "key": "bamboo-vinegar-liquid-production",
  "title": "竹酢液の生産量",
  "description": "1年間に生産された竹酢液の量。",
  "note": "林野庁「特用林産基礎資料」の値。竹酢液は、竹炭を焼くときの煙を冷やして集めた液体。土の改良などに使う。生産者が特定されるため値が公表されない県は、順位に含まない。",
  "unit": "L",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003290716",
    "cdCat01": "001",
    "areaAxis": {
      "axis": "area",
      "scheme": "name"
    },
    "displayName": "特用林産物生産統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003290716"
  },
  "denominator": "none",
  "surveyId": "special-forest-products-statistics",
  "supplementalSources": [
    {
      "years": [
        2014,
        2015,
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003287466",
        "cdCat01": "100",
        "cdCat02": "120",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "特用林産物生産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003287466"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年より後の、多くの県の値がそろう県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2017
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreys",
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
