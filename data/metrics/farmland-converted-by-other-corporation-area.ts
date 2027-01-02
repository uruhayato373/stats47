import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmlandConvertedByOtherCorporationArea: MetricConfig = {
  "key": "farmland-converted-by-other-corporation-area",
  "title": "法人や団体が転用した農地の面積",
  "description": "耕作の事業を行わない法人や団体が、農地法第4条・第5条の許可や届出をして転用した農地の面積。",
  "note": "許可や届出によらない転用は含まない。実績のない県は値を載せていない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003386432",
    "cdTab": "180",
    "cdCat01": "180",
    "cdCat02": "100",
    "cdCat03": "100",
    "areaRemap": "single-prefecture-region",
    "displayName": "農地の権利移動・借賃等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003386432"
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
