import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const inspectedGlutinousRiceVolume: MetricConfig = {
  "key": "inspected-glutinous-rice-volume",
  "title": "検査を受けたもち米の量",
  "unit": "t",
  "category": "agriculture",
  "description": "その年にとれた水稲のもち米のうち、品質の検査を受けた玄米の重さ。",
  "note": "国の基準で品質を調べる検査を受けた量で、検査を受けない米は含まない。2004年は県の行がずれて書かれているため載せていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「食糧統計年報」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500310",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "検査を受けたもち米の量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500310",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000007722663",
        "table": "検査・出荷編_1_玄米検査実績_都道府県別_水稲、陸稲、うるち、もち別（平成20年産）",
        "valueColumn": "水稲/もち",
        "dataYear": "2003〜2008年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500310 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric inspected-glutinous-rice-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric inspected-glutinous-rice-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/inspected-glutinous-rice-volume.json"
      }
    },
    "displayName": "農林水産省「食糧統計年報」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500310"
  },
  "seriesEnd": {
    "lastYear": 2008,
    "reason": "食糧統計年報の県別の表は2008年度の回が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2003, 2005, 2006, 2007, 2008]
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
  "surveyId": "food-supply-statistics-yearbook",
  "isActive": false
};
