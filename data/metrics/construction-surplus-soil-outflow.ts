import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const constructionSurplusSoilOutflow: MetricConfig = {
  "key": "construction-surplus-soil-outflow",
  "title": "建設発生土の搬出量",
  "unit": "千m³",
  "category": "construction",
  "description": "工事で掘った土のうち、1年度に工事の現場の外へ運び出した量。",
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
      "description": "建設発生土の搬出量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600010",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040557329",
        "table": "建設副産物搬出量総括表",
        "valueColumn": "品目:建設発生土単位:千m3/建築/工事/計",
        "dataYear": "2005〜2024年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00600010.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric construction-surplus-soil-outflow --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric construction-surplus-soil-outflow --src-dir /tmp/stats47-estat-files --write-local --out /tmp/construction-surplus-soil-outflow.json"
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
    "years": [2005, 2008, 2012, 2018, 2024]
  },
  "yearFormat": "fiscal",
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
  "surveyId": "construction-byproduct-survey",
  "isActive": false
};
