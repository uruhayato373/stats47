import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryOffshoreDeepSeaWorkerCount: MetricConfig = {
  "key": "fishery-offshore-deep-sea-worker-count",
  "title": "沖合・遠洋漁業で働く人の数",
  "unit": "人",
  "category": "agriculture",
  "description": "漁業就業者のうち、主に沖合漁業か遠洋漁業で働く人の数。",
  "note": "海に面した39都道府県が対象の漁業構造動態調査の値。全部を調べる漁業センサスの年（1993年・1998年）の値も同じ表に含む。働く人が住んでいる都道府県で数えている。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「漁業構造動態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500213",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "沖合・遠洋漁業で働く人の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500213",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000001210410",
        "table": "平成14年統計表 都道府県編_3-9_漁業就業者数 沿岸・沖合・遠洋別漁業就業者数",
        "valueColumn": "3漁業就業者数/(9)沿岸、沖合・遠洋別/漁業就業者数/単位:人/沖合・遠洋漁業",
        "dataYear": "2001〜2002年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500213.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric fishery-offshore-deep-sea-worker-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric fishery-offshore-deep-sea-worker-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/fishery-offshore-deep-sea-worker-count.json"
      }
    },
    "displayName": "農林水産省「漁業構造動態調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500213"
  },
  "seriesEnd": {
    "lastYear": 2002,
    "reason": "この調査の都道府県別の表計算ファイルは2002年の結果が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2001,
    "to": 2002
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
  "surveyId": "fishery-structure-dynamics-survey",
  "isActive": false
};
