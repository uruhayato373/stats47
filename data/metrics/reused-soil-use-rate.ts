import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const reusedSoilUseRate: MetricConfig = {
  "key": "reused-soil-use-rate",
  "title": "工事で使う土砂の再生資源利用率",
  "unit": "％",
  "category": "construction",
  "description": "工事の現場に運び込んで使った土砂のうち、ほかの工事で出た土や改良した土などの再生資源が占める割合。",
  "note": "工事の場所のある都道府県で数える。一定の規模以上の工事を調べ、残りを推計した値。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「建設副産物実態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600010",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "工事で使う土砂の再生資源利用率の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600010",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040557331",
        "table": "資材利用量及び再生資源利用率総括表（現場内利用除く）",
        "valueColumn": "表5(2)/資材利用量及び再生資源利用率総括表(品目:土砂単位:千m3)/【現場内利用を除く】/合計/計/うち再利用材/利用率/都道府県",
        "dataYear": "2018〜2024年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00600010.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric reused-soil-use-rate --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric reused-soil-use-rate --src-dir /tmp/stats47-estat-files --write-local --out /tmp/reused-soil-use-rate.json"
      }
    },
    "displayName": "国土交通省「建設副産物実態調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600010"
  },
  "seriesEnd": {
    "lastYear": 2024,
    "reason": "この調査の最も新しい回が2024年度である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2018, 2024]
  },
  "yearFormat": "fiscal",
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
  "surveyId": "construction-byproduct-survey",
  "isActive": false
};
