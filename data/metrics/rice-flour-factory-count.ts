import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const riceFlourFactoryCount: MetricConfig = {
  "key": "rice-flour-factory-count",
  "title": "米粉工場の数",
  "unit": "工場",
  "category": "miningindustry",
  "description": "米を粉にする工場の数。",
  "note": "従業員の数が分からない工場も含む。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「米麦加工食品生産動態等統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500307",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "米粉工場の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500307",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000007655740",
        "table": "平成20年米麦加工食品企業実態動向_4_米穀粉_都道府県別、従業員数規模別工場数",
        "valueColumn": "合計",
        "dataYear": "2007〜2008年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500307 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric rice-flour-factory-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric rice-flour-factory-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/rice-flour-factory-count.json"
      }
    },
    "displayName": "農林水産省「米麦加工食品生産動態等統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500307"
  },
  "seriesEnd": {
    "lastYear": 2008,
    "reason": "米麦加工食品の生産動向の県別の表は2009年の回が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2007,
    "to": 2008
  },
  "yearFormat": "calendar",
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
  "surveyId": "processed-grain-production-survey",
  "isActive": false
};
