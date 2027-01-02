import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const freshNoodleProductionVolume: MetricConfig = {
  "key": "fresh-noodle-production-volume",
  "title": "生めん・ゆでめんの生産量",
  "unit": "t",
  "category": "miningindustry",
  "description": "県内の工場で1年間に作った、生・ゆで・蒸しのうどん、中華めん、そばと、ぎょうざの皮などの量。",
  "note": "使った小麦粉の重さで数えた量。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「米麦加工食品生産動態等統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500307",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "生めん・ゆでめんの生産量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500307",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000007655722",
        "table": "平成21年米麦加工食品生産動向_1_平成21年の生産量_(参考3）生めん類の都道府県別生産量",
        "valueColumn": "(単位:小麦粉使用トン)/合計/ゆでめん",
        "dataYear": "2003〜2009年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500307 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric fresh-noodle-production-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric fresh-noodle-production-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/fresh-noodle-production-volume.json"
      }
    },
    "displayName": "農林水産省「米麦加工食品生産動態等統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500307"
  },
  "seriesEnd": {
    "lastYear": 2009,
    "reason": "米麦加工食品の生産動向の県別の表は2009年の回が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2009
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
  "surveyId": "processed-grain-production-survey",
  "isActive": false
};
