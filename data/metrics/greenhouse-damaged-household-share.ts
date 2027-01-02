import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const greenhouseDamagedHouseholdShare: MetricConfig = {
  "key": "greenhouse-damaged-household-share",
  "title": "被害を受けた園芸施設の農家の割合",
  "unit": "％",
  "category": "agriculture",
  "description": "園芸施設共済に加入する農家のうち、台風や大雪などの被害で共済金の対象になった農家の割合。",
  "note": "園芸施設共済（農業用のハウスや温室の損害に共済金を支払う公的な保険）の集計。年度の途中で加入・脱退した農家は加入していた期間の長さで数えるため、分母は小数になる。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「園芸施設共済統計表」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500608",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "被害を受けた園芸施設の農家の割合の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500608",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031391829",
        "table": "都道府県別統計表_3-4_被害率_合計",
        "valueColumn": "被害を受けた園芸施設の農家の割合",
        "dataYear": "2004〜2013年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500608.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric greenhouse-damaged-household-share --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric greenhouse-damaged-household-share --src-dir /tmp/stats47-estat-files --write-local --out /tmp/greenhouse-damaged-household-share.json"
      }
    },
    "displayName": "農林水産省「園芸施設共済統計表」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500608"
  },
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "この割合を載せた表計算ファイルは2013年度の園芸施設共済統計表が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2004, 2005, 2006, 2007, 2010, 2011, 2012, 2013]
  },
  "yearFormat": "fiscal",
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
  "surveyId": "greenhouse-mutual-aid-statistics",
  "isActive": false
};
