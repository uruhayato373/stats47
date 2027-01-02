import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const teaCumulativePickedArea: MetricConfig = {
  "key": "tea-cumulative-picked-area",
  "title": "茶を摘み取った延べ面積",
  "unit": "ha",
  "category": "agriculture",
  "description": "一番茶・二番茶などの茶期ごとに摘み取った面積を1年分足し合わせた面積。",
  "note": "同じ畑で年に何度も摘むため、茶畑の面積より大きくなる。年によって調べた県の範囲が違い、主産県だけの年がある。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「作物統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500221",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "茶を摘み取った延べ面積の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500221",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000007054712",
        "table": "作物統計_16_収穫量累年統計_茶_北海道(昭和34年～平成24年)",
        "valueColumn": "摘採延べ面積/ha",
        "dataYear": "1985〜2012年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500221.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric tea-cumulative-picked-area --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric tea-cumulative-picked-area --src-dir /tmp/stats47-estat-files --write-local --out /tmp/tea-cumulative-picked-area.json"
      }
    },
    "displayName": "農林水産省「作物統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500221"
  },
  "seriesEnd": {
    "lastYear": 2012,
    "reason": "この統計の長期累年の表は2012年を最後に e-Stat に無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1985,
    "to": 2012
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
  "surveyId": "crop-statistics",
  "isActive": false
};
