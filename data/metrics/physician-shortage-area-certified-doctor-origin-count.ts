import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const physicianShortageAreaCertifiedDoctorOriginCount: MetricConfig = {
  "key": "physician-shortage-area-certified-doctor-origin-count",
  "title": "医師の少ない地域で経験を積み認定された医師の数",
  "subtitle": "出身県別",
  "unit": "人",
  "category": "socialsecurity",
  "description": "医師の少ない地域で6か月以上働いた経験を国が認定する「医師少数区域経験認定医師」になった医師の数。医師の出身の県で数える。",
  "note": "その年度に新しく認定された人数で、累計ではない。2020年度は10月から3月までの半年分。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「医師少数区域経験認定医師に関する調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450127",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "医師の少ない地域で経験を積み認定された医師の数（出身県別）の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450127",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040439029",
        "table": "医師少数区域経験認定医師に関する調査（統計表）",
        "valueColumn": "医師少数区域経験認定医師の認定に必要な業務を行った主な勤務地/総数",
        "dataYear": "2020〜2024年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450127.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric physician-shortage-area-certified-doctor-origin-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric physician-shortage-area-certified-doctor-origin-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/physician-shortage-area-certified-doctor-origin-count.json"
      }
    },
    "displayName": "厚生労働省「医師少数区域経験認定医師に関する調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450127"
  },
  "seriesEnd": {
    "lastYear": 2024,
    "reason": "この調査の統計表は、2024年度の認定の分が e-Stat にある最新の回である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2024
  },
  "yearFormat": "fiscal",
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
  "surveyId": "physician-shortage-area-certified-doctor-survey",
  "isActive": false
};
