import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const japaneseLanguageVolunteerTeacherCount: MetricConfig = {
  "key": "japanese-language-volunteer-teacher-count",
  "title": "ボランティアで日本語を教える人の数",
  "unit": "人",
  "category": "educationsports",
  "description": "日本語を教える機関や団体で、ボランティアとして教える人の数。",
  "note": "調査に回答した機関と団体の分。給与を受ける常勤と非常勤の教師は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "文部科学省「日本語教育実態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400206",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "ボランティアで日本語を教える人の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00400206",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040365062",
        "table": "国内の日本語教育の概要（報告書データ）",
        "valueColumn": "日本語教師等の数/ボランティア",
        "dataYear": "2024年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00400206.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric japanese-language-volunteer-teacher-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric japanese-language-volunteer-teacher-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/japanese-language-volunteer-teacher-count.json"
      }
    },
    "displayName": "文部科学省「日本語教育実態調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400206"
  },
  "seriesEnd": {
    "lastYear": 2024,
    "reason": "県別の表がある表計算ファイルは2024年度の回だけが e-Stat にある"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2024,
    "to": 2024
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "japanese-language-education-survey",
  "isActive": false
};
