import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pottedPlantDirectSaleVolume: MetricConfig = {
  "key": "potted-plant-direct-sale-volume",
  "title": "消費者に直接売った鉢植えの花・植物の数",
  "unit": "千鉢",
  "category": "agriculture",
  "description": "農協・業者と出荷の多い農家・会社が、直売所やインターネットなどで消費者に直接売った鉢植えの花・植物の数。",
  "note": "農協・任意組合・集荷業者・産地の市場と、出荷の多い農家・会社が対象。出荷の少ない農家が自分で市場に出した分は含まない。数値が少数の組織に限られる県は公表されず、順位に入らない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「青果物・花き集出荷機構調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500242",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "消費者に直接売った鉢植えの花・植物の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500242",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000007398163",
        "table": "花き都道府県別統計表_2-8_品目別の出荷先別組織数及び出荷量 鉢もの類_集出荷組織計",
        "valueColumn": "ク鉢もの類/(ア)集出荷組織計/出荷先別出荷量/直接販売/スーパー/出荷量",
        "dataYear": "2006年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500242 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric potted-plant-direct-sale-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric potted-plant-direct-sale-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/potted-plant-direct-sale-volume.json"
      }
    },
    "displayName": "農林水産省「青果物・花き集出荷機構調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500242"
  },
  "seriesEnd": {
    "lastYear": 2006,
    "reason": "花きの県別の表は2006年の回だけが e-Stat にある"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2006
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
  "surveyId": "produce-flower-shipping-organization-survey",
  "isActive": false
};
