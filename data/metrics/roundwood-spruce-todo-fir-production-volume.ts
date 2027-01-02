import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const roundwoodSpruceTodoFirProductionVolume: MetricConfig = {
  "key": "roundwood-spruce-todo-fir-production-volume",
  "title": "えぞまつ・とどまつの丸太の生産量",
  "unit": "千m³",
  "category": "agriculture",
  "description": "えぞまつととどまつの素材（丸太）を1年間に生産した量。",
  "note": "木材需給報告書の長期累年統計。1978年以前はからまつを含む値なので載せていない。ほとんどが北海道の生産で、値のある県が5つに満たない年は除いた。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「木材需給報告書」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500219",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "えぞまつ・とどまつの丸太の生産量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500219",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000007056791",
        "table": "木材需給報告書_3-2_主要樹種別素材生産量累年統計_都道府県別_北海道(昭和35年～平成25年)",
        "valueColumn": "針葉樹/えぞまつ・とどまつ/千m3",
        "dataYear": "1979〜2000年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500219.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric roundwood-spruce-todo-fir-production-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric roundwood-spruce-todo-fir-production-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/roundwood-spruce-todo-fir-production-volume.json"
      }
    },
    "displayName": "農林水産省「木材需給報告書」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500219"
  },
  "seriesEnd": {
    "lastYear": 2000,
    "reason": "長期累年の表で値のある県が5つ以上ある年の最後が2012年"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [1979, 1980, 1981, 1982, 1983, 1984, 1985, 1986, 1987, 1988, 1989, 1992, 1994, 1995, 1999, 2000]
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
  "surveyId": "wood-supply-demand-report",
  "isActive": false
};
