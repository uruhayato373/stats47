import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const smallEstablishmentMonthlyCashEarningsWholesaleRetail: MetricConfig = {
  "key": "small-establishment-monthly-cash-earnings-wholesale-retail",
  "title": "従業員1〜4人の事業所の月給",
  "subtitle": "卸売業・小売業",
  "description": "従業員1〜4人の事業所で働く卸売業・小売業の労働者の、7月にきまって支給する現金給与額の平均。",
  "note": "常用労働者が1〜4人の事業所の抽出調査で、各年7月の値。賞与は含まない。業種を分けると標本が少なく、年ごとの変動が大きい。",
  "unit": "円",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003138102",
    "cdTab": "3058",
    "cdCat01": "001",
    "cdCat02": "I",
    "displayName": "毎月勤労統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003138102"
  },
  "denominator": "none",
  "surveyId": "monthly-labour-survey",
  "seriesEnd": {
    "lastYear": 2020,
    "reason": "e-Stat にある県別の値は、表計算ファイルも含めて2020年が最後"
  },
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [2004, 2005, 2006, 2007, 2008, 2015, 2016, 2017, 2018, 2019, 2020],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "厚生労働省「毎月勤労統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450071",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "from": 2004,
    "to": 2020
  },
  "yearFormat": "calendar",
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
