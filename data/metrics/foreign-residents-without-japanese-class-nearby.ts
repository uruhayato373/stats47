import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignResidentsWithoutJapaneseClassNearby: MetricConfig = {
  "key": "foreign-residents-without-japanese-class-nearby",
  "title": "日本語教室が無い市区町村に住む外国人の数",
  "unit": "人",
  "category": "educationsports",
  "description": "域内に日本語教室が無い市区町村に住む在留外国人の数。",
  "note": "教室が無い市区町村の在留外国人の合計。政令指定都市は行政区ごとに教室の有無をみる。隣の市区町村の教室に通える人も含む。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "文部科学省「日本語教育実態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400206",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "日本語教室が無い市区町村に住む外国人の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00400206",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040365062",
        "table": "国内の日本語教育の概要（報告書データ）",
        "valueColumn": "空白地域に住む在留外国人数",
        "dataYear": "2024年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00400206.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric foreign-residents-without-japanese-class-nearby --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric foreign-residents-without-japanese-class-nearby --src-dir /tmp/stats47-estat-files --write-local --out /tmp/foreign-residents-without-japanese-class-nearby.json"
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
    "colorScheme": "interpolateBlues",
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
