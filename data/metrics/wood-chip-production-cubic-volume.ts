import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const woodChipProductionCubicVolume: MetricConfig = {
  "key": "wood-chip-production-cubic-volume",
  "title": "木材チップの生産量",
  "subtitle": "体積",
  "unit": "千m³",
  "category": "agriculture",
  "description": "木材チップ工場が1年間に生産した木材チップの体積。",
  "note": "木材需給報告書の長期累年統計。2004年から重さ（トン）で調べるようになったため、体積で調べた2003年までの値だけを載せている。1971年以前は沖縄県の値が無い。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「木材需給報告書」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500219",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "木材チップの生産量（体積）の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500219",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000007056936",
        "table": "木材需給報告書_7_木材チップ累年統計_北海道(昭和35年～平成25年)",
        "valueColumn": "生産量/千m3",
        "dataYear": "1961〜2003年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500219.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric wood-chip-production-cubic-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric wood-chip-production-cubic-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/wood-chip-production-cubic-volume.json"
      }
    },
    "displayName": "農林水産省「木材需給報告書」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500219"
  },
  "seriesEnd": {
    "lastYear": 2003,
    "reason": "2004年から生産量の単位が重さ（トン）に変わり、体積の値は2003年が最後になった"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1961,
    "to": 2003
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
  "surveyId": "wood-supply-demand-report",
  "isActive": false
};
