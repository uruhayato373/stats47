import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const homelessCountWomen: MetricConfig = {
  "key": "homeless-count-women",
  "title": "女性のホームレスの数",
  "unit": "人",
  "category": "socialsecurity",
  "description": "都市公園、河川、道路、駅舎などで起居していることを目視で確かめた人のうち、女性の数。",
  "note": "1月に市区町村の職員などが巡回して目で見て数えた概数で、ネットカフェなどで夜を過ごす人は含まない。性別を見分けられなかった人は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「ホームレスの実態に関する全国調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450323",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "女性のホームレスの数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450323",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031740732",
        "table": "平成30年ホームレスの実態に関する全国調査（概数調査）",
        "valueColumn": "平成30年調査/女",
        "dataYear": "2016〜2018年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450323 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric homeless-count-women --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric homeless-count-women --src-dir /tmp/stats47-estat-files --write-local --out /tmp/homeless-count-women.json"
      }
    },
    "displayName": "厚生労働省「ホームレスの実態に関する全国調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450323"
  },
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "2019年以降の結果は、県別の値を読み取れるファイルがこの調査の統計表として e-Stat に置かれていない"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
    "to": 2018
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "homeless-count-survey",
  "isActive": false
};
