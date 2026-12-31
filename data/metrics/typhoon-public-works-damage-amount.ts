import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const typhoonPublicWorksDamageAmount: MetricConfig = {
  "key": "typhoon-public-works-damage-amount",
  "title": "台風による公共土木施設の被害額",
  "description": "台風で壊れた公共土木施設のうち、都道府県の復旧事業の対象になった金額。",
  "note": "都道府県の分で、指定都市と市町村の分は含まない。号数の付いた個別の台風は別の区分に分かれている。",
  "unit": "千円",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003388003",
    "cdTab": "110",
    "cdCat01": "16T08",
    "cdCat03": "120",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "災害統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003388003"
  },
  "denominator": "none",
  "surveyId": "public-works-disaster-statistics",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003388002",
        "cdTab": "110",
        "cdCat01": "15T10",
        "cdCat03": "120",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "災害統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003388002"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003388624",
        "cdTab": "110",
        "cdCat01": "14T09",
        "cdCat03": "120",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "災害統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003388624"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2016
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
