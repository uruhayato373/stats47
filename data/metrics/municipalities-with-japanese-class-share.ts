import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const municipalitiesWithJapaneseClassShare: MetricConfig = {
  "key": "municipalities-with-japanese-class-share",
  "title": "日本語教室がある市区町村の割合",
  "unit": "％",
  "category": "educationsports",
  "description": "市区町村のうち、域内に日本語教室がある市区町村の割合。",
  "note": "政令指定都市は行政区ごとに数える。オンラインだけの教室など、調査に回答のない教室は数えていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "文部科学省「日本語教育実態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400206",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "日本語教室がある市区町村の割合の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00400206",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040365062",
        "table": "国内の日本語教育の概要（報告書データ）",
        "valueColumn": "令和6年度/Aに占めるBの割合",
        "dataYear": "2022〜2024年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00400206.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric municipalities-with-japanese-class-share --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric municipalities-with-japanese-class-share --src-dir /tmp/stats47-estat-files --write-local --out /tmp/municipalities-with-japanese-class-share.json"
      }
    },
    "displayName": "文部科学省「日本語教育実態調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400206"
  },
  "seriesEnd": {
    "lastYear": 2024,
    "reason": "県別の表がある表計算ファイルは2024年度の回だけが e-Stat にあり、2022〜2024年度の値が載る"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2024
  },
  "yearFormat": "fiscal",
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
  "surveyId": "japanese-language-education-survey",
  "isActive": false
};
