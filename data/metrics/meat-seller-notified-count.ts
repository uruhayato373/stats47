import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const meatSellerNotifiedCount: MetricConfig = {
  "key": "meat-seller-notified-count",
  "title": "届け出をした食肉販売業者の数",
  "description": "保健所などに届け出て、食肉を売っている業者の年度末の数。",
  "note": "値は届け出があった業者だけ。届け出が無い県は0。",
  "unit": "業者",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003360891",
    "cdTab": "220",
    "displayName": "食肉検査等情報還元調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003360891"
  },
  "denominator": "none",
  "surveyId": "meat-inspection-survey",
  "supplementalSources": [
    {
      "years": [2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "厚生労働省「食肉検査等情報還元調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450192",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003360891",
        "cdTab": "220",
        "displayName": "食肉検査等情報還元調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003360891"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003360891",
        "cdTab": "220",
        "displayName": "食肉検査等情報還元調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003360891"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2025
  },
  "yearFormat": "fiscal",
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
