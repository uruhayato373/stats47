import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nankouCitrusHarvestVolume: MetricConfig = {
  "key": "nankou-citrus-harvest-volume",
  "title": "南香(かんきつ)の収穫量",
  "unit": "t",
  "category": "agriculture",
  "description": "その年に収穫した南香(かんきつ)の重さ。",
  "note": "特産果樹を調べる統計で、表に載る県だけの値。載っていない県は、作っていないのか報告が無いのかを区別できない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「特産果樹生産動態等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500503",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "南香(かんきつ)の収穫量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500503",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002657225",
        "table": "特産果樹生産出荷実績調査_2-2_種類別栽培状況（都道府県）_１） かんきつ類の果樹",
        "valueColumn": "収穫量/うちウイルスフリー苗/t",
        "dataYear": "2003〜2006年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500503.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric nankou-citrus-harvest-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric nankou-citrus-harvest-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/nankou-citrus-harvest-volume.json"
      }
    },
    "displayName": "農林水産省「特産果樹生産動態等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500503"
  },
  "seriesEnd": {
    "lastYear": 2006,
    "reason": "値のある県が5つ以上ある最後の回が2006年産"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2006
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "special-fruit-production-survey",
  "isActive": false
};
