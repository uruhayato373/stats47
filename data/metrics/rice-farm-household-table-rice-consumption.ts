import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const riceFarmHouseholdTableRiceConsumption: MetricConfig = {
  "key": "rice-farm-household-table-rice-consumption",
  "title": "米農家1戸当たりのご飯用の米の消費量",
  "description": "米農家1戸が1年間にご飯として食べた米の量。",
  "note": "米を作る農家を抽出して調べた1戸当たりの平均。年度の値。",
  "unit": "kg",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348563",
    "cdCat01": "007",
    "displayName": "生産者の米穀在庫等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348563"
  },
  "denominator": "none",
  "surveyId": "producer-rice-stock-survey",
  "supplementalSources": [
    {
      "years": [2010, 2011, 2012, 2013, 2014],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "農林水産省「生産者の米穀在庫等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500244",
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
        "statsDataId": "0003321512",
        "cdCat01": "006",
        "displayName": "生産者の米穀在庫等調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003321512"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003201522",
        "cdCat01": "006",
        "displayName": "生産者の米穀在庫等調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003201522"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年度より後の生産者の米穀在庫の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2017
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
