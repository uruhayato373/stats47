import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const gardenTreeCorporateProducerCount: MetricConfig = {
  "key": "garden-tree-corporate-producer-count",
  "title": "庭木や緑化樹を生産する会社の数",
  "unit": "事業体",
  "category": "agriculture",
  "description": "庭木や公園・街路に植える緑化樹を、売るために育てる会社などの法人の数。",
  "note": "庭や公園、街路などに植えるための木を、売るために育てる生産者が対象。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「緑化樹木の生産状況調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00501003",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "庭木や緑化樹を生産する会社の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00501003",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000008283764",
        "table": "都道府県別統計表_3-1_経営形態別生産事業体数",
        "valueColumn": "法人",
        "dataYear": "2002〜2009年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00501003 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric garden-tree-corporate-producer-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric garden-tree-corporate-producer-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/garden-tree-corporate-producer-count.json"
      }
    },
    "displayName": "農林水産省「緑化樹木の生産状況調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00501003"
  },
  "seriesEnd": {
    "lastYear": 2009,
    "reason": "花木等生産状況調査の県別の表は2009年の回が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2002,
    "to": 2009
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "greening-tree-production-survey",
  "isActive": false
};
