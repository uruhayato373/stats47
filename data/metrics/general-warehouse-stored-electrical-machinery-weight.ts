import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const generalWarehouseStoredElectricalMachineryWeight: MetricConfig = {
  "key": "general-warehouse-stored-electrical-machinery-weight",
  "title": "普通倉庫に預けられている電気機械の量",
  "unit": "千トン",
  "category": "infrastructure",
  "description": "一般の建物の倉庫に預けられている電気機械の重さ。",
  "note": "倉庫業者からの報告をまとめたもので、報告した業者の数によって値が動く。2013年3月末の値。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「倉庫統計季報」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600100",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "普通倉庫に預けられている電気機械の量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600100",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031416375",
        "table": "倉庫統計季報 2013年 1月～3月号",
        "valueColumn": "電気機械",
        "dataYear": "2013年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00600100 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric general-warehouse-stored-electrical-machinery-weight --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric general-warehouse-stored-electrical-machinery-weight --src-dir /tmp/stats47-estat-files --write-local --out /tmp/general-warehouse-stored-electrical-machinery-weight.json"
      }
    },
    "displayName": "国土交通省「倉庫統計季報」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600100"
  },
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "この統計の県別の表は、e-Stat では2011年から2013年初めまでの分だけが公開されている"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2013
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
  "surveyId": "warehouse-statistics-quarterly",
  "isActive": false
};
