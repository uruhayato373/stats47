import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const municipalHealthNurseCount: MetricConfig = {
  "key": "municipal-health-nurse-count",
  "title": "保健所と市区町村で働く常勤の保健師の数",
  "description": "保健所と市区町村に置かれている常勤の保健師の数。",
  "note": "年度末の数。病院や会社で働く保健師は含まない。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065797",
    "cdTab": "330",
    "cdCat01": "150",
    "displayName": "地域保健・健康増進事業報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065797"
  },
  "denominator": "none",
  "surveyId": "regional-health-promotion-report",
  "supplementalSources": [
    {
      "years": [1997, 1998],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "厚生労働省「地域保健事業報告（保健所運営報告）」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450030",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004045039",
        "cdTab": "330",
        "cdCat01": "150",
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004045039"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004027804",
        "cdTab": "330",
        "cdCat01": "150",
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004027804"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [1997, 1998, 2020, 2021, 2022]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
