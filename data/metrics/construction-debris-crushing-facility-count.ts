import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const constructionDebrisCrushingFacilityCount: MetricConfig = {
  "key": "construction-debris-crushing-facility-count",
  "title": "建設廃材の破砕施設の数",
  "unit": "施設",
  "category": "construction",
  "description": "工事で出たコンクリートやアスファルトのかたまりを砕いて、再生砕石などにする施設の数。",
  "note": "各年度の3月31日の時点の数。調査に回答のあった施設だけを数える。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「建設副産物実態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600010",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "建設廃材の破砕施設の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600010",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040557935",
        "table": "建設副産物の再資源化施設等の設置状況",
        "valueColumn": "建設廃材施設/破砕/建設発生土受入地",
        "dataYear": "2018〜2024年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00600010.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric construction-debris-crushing-facility-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric construction-debris-crushing-facility-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/construction-debris-crushing-facility-count.json"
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
