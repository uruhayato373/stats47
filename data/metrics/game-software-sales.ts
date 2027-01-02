import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const gameSoftwareSales: MetricConfig = {
  "key": "game-software-sales",
  "title": "ゲームソフトの年間売上高",
  "subtitle": "特定サービス産業実態調査",
  "unit": "百万円",
  "category": "ict",
  "description": "県内の情報サービス業の事業所が、自社で開発したゲームソフトを1年間に売った金額。",
  "note": "事業所のある県で数えた値。事業所が少ない県は数字が伏せられ、値が無いことがある。経済センサスなど、ほかの調査の値とは調べる範囲が違うので比べられない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "経済産業省「特定サービス産業実態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550040",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "ゲームソフトの年間売上高の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00550040",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002229255",
        "table": "02 情報サービス業_3_統計表データ",
        "valueColumn": "【目次へ戻る】/業務種類別/ソフトウェアプロダクツ/ゲームソフト/年間売上高/(百万円)",
        "dataYear": "2001〜2005年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00550040 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric game-software-sales --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric game-software-sales --src-dir /tmp/stats47-estat-files --write-local --out /tmp/game-software-sales.json"
      }
    },
    "displayName": "経済産業省「特定サービス産業実態調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550040"
  },
  "seriesEnd": {
    "lastYear": 2005,
    "reason": "この業種の県別の表は、e-Stat では2005年の調査が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2001,
    "to": 2005
  },
  "yearFormat": "calendar",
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
  "surveyId": "specified-service-industries-survey",
  "isActive": false
};
