import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const cowpeaHarvestVolume: MetricConfig = {
  "key": "cowpea-harvest-volume",
  "title": "ささげの収穫量",
  "unit": "t",
  "category": "agriculture",
  "description": "1年間に収穫したささげの重さ。",
  "note": "作っている県だけの値で、載っていない県は作っていないか報告が無い。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「特産農作物の生産実績調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500505",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "ささげの収穫量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500505",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000007519132",
        "table": "特産農作物の生産実績_1-2-5-1_豆類の作付面積及び生産量_ささげ_都道府県別生産状況",
        "valueColumn": "収穫量/(t)",
        "dataYear": "2002〜2007年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500505.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric cowpea-harvest-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric cowpea-harvest-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/cowpea-harvest-volume.json"
      }
    },
    "displayName": "農林水産省「特産農作物の生産実績調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500505"
  },
  "seriesEnd": {
    "lastYear": 2007,
    "reason": "特産農作物の生産実績調査の県別の表は2007年産が最後の年"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2002, 2003, 2005, 2006, 2007]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "specialty-crop-production-survey",
  "isActive": false
};
