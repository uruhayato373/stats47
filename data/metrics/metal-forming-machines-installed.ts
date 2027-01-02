import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const metalFormingMachinesInstalled: MetricConfig = {
  "key": "metal-forming-machines-installed",
  "title": "工場にある金属の曲げ・プレス機械の台数",
  "unit": "台",
  "category": "miningindustry",
  "description": "プレス機械など、金属を曲げたり押したりして形を作る機械（第二次金属加工機械）を、工場が持っている台数。",
  "note": "1994年の調査で、いまの台数ではない。調査の対象になった工場の分で、県内のすべての工場の数ではない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "経済産業省「特定機械設備統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550070",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "工場にある金属の曲げ・プレス機械の台数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00550070",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002311621",
        "table": "6_第6表",
        "valueColumn": "第二次金属加工機械/構成比",
        "dataYear": "1994年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00550070.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric metal-forming-machines-installed --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric metal-forming-machines-installed --src-dir /tmp/stats47-estat-files --write-local --out /tmp/metal-forming-machines-installed.json"
      }
    },
    "displayName": "経済産業省「特定機械設備統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550070"
  },
  "seriesEnd": {
    "lastYear": 1994,
    "reason": "特定機械設備統計の県別の値で e-Stat にあるのは1994年の回だけ"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1994,
    "to": 1994
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "specified-machinery-equipment-survey",
  "isActive": false
};
