import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const crimsonYellowbackSeaBreamFisheryOutputValue: MetricConfig = {
  "key": "crimson-yellowback-sea-bream-fishery-output-value",
  "title": "ちだい・きだいの漁業産出額",
  "description": "海面漁業で獲れたちだい・きだいの1年間の産出額。",
  "note": "海で獲った天然の水産物の産出額。養殖は含まない。海のない県は含まない。",
  "unit": "百万円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001886486",
    "cdCat02": "050",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name",
      "coverage": "coastal"
    },
    "displayName": "漁業産出額",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001886486"
  },
  "denominator": "none",
  "surveyId": "fishery-output-statistics",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001781904",
        "cdCat02": "050",
        "displayName": "漁業産出額",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001781904"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003270465",
        "cdCat01": "050",
        "displayName": "漁業産出額",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003270465"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218314",
        "cdCat01": "050",
        "displayName": "漁業産出額",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218314"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "e-Stat のデータベースに2018年より後の魚種別の産出額の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2018
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
