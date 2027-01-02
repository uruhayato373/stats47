import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const quarriedBuildingStoneProductionWeight: MetricConfig = {
  "key": "quarried-building-stone-production-weight",
  "title": "採石場の石材の生産量",
  "unit": "千t",
  "category": "miningindustry",
  "description": "採石場で生産した石材の1年の重さ。切石や石垣用の石、割ぐり石などを含み、道路やコンクリートに使う砕石は含まない。",
  "note": "採石業者が国に出した報告を集計した値で、値が伏せられた県は順位に含まれない。伏せられる県は年によって変わる。年は報告書の版の年。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "経済産業省「採石業者の業務の状況に関する報告書」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00551190",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "採石場の石材の生産量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00551190",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040267427",
        "table": "令和５年版",
        "valueColumn": "石材/計/トン",
        "dataYear": "2019〜2023年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00551190.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric quarried-building-stone-production-weight --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric quarried-building-stone-production-weight --src-dir /tmp/stats47-estat-files --write-local --out /tmp/quarried-building-stone-production-weight.json"
      }
    },
    "displayName": "経済産業省「採石業者の業務の状況に関する報告書」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00551190"
  },
  "seriesEnd": {
    "lastYear": 2023,
    "reason": "e-Stat にある最も新しい版が2023年（令和5年版）である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2019,
    "to": 2023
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
  "surveyId": "quarrying-operations-report",
  "isActive": false
};
