import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const newbornHomeVisitProgramRate: MetricConfig = {
  "key": "newborn-home-visit-program-rate",
  "title": "赤ちゃんのいる家庭への全戸訪問の訪問率",
  "unit": "％",
  "category": "socialsecurity",
  "description": "1年度の出生数に対する、乳児家庭全戸訪問事業で訪問した家庭の数の割合。",
  "note": "生後4か月までの赤ちゃんのいる家庭を市町村の保健師などが訪ねる「乳児家庭全戸訪問事業」の実績。出生数には訪問の時期が翌年度になる子どもや転出した子どもも含まれる。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「子どもを守る地域ネットワーク等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450277",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "赤ちゃんのいる家庭への全戸訪問の訪問率の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450277",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000028831188",
        "table": "第46表 訪問率（平成24年度中に乳児家庭全戸訪問事業で訪問した家庭数／平成24年度中の出生数），都道府県別",
        "valueColumn": "訪問した家庭数と出生率に占める訪問率",
        "dataYear": "2012年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450277 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric newborn-home-visit-program-rate --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric newborn-home-visit-program-rate --src-dir /tmp/stats47-estat-files --write-local --out /tmp/newborn-home-visit-program-rate.json"
      }
    },
    "displayName": "厚生労働省「子どもを守る地域ネットワーク等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450277"
  },
  "seriesEnd": {
    "lastYear": 2012,
    "reason": "同じ内容の調査が e-Stat の表計算ファイルに置かれているのは2013年の回だけ"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2012,
    "to": 2012
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "child-protection-network-survey",
  "isActive": false
};
