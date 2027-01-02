import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmlandActGratuitousTransferCount: MetricConfig = {
  "key": "farmland-act-gratuitous-transfer-count",
  "title": "農地の無償の所有権移転件数",
  "description": "耕作を目的に農地法第3条の許可を受けて行われた、贈与などの無償の所有権移転の件数。",
  "note": "相続による取得は含まない。実績のない県は値を載せていない。",
  "unit": "件",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003386384",
    "cdTab": "120",
    "cdCat01": "100",
    "cdCat02": "100",
    "areaRemap": "single-prefecture-region",
    "displayName": "農地の権利移動・借賃等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003386384"
  },
  "denominator": "none",
  "surveyId": "farmland-transfer-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [2003, 2004, 2005, 2006, 2007, 2008, 2009],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "農林水産省「農地の権利移動・借賃等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500601",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "years": [2003, 2004, 2005, 2006, 2007, 2008, 2009, 2014, 2015, 2016]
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
