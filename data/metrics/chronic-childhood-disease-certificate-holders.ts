import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const chronicChildhoodDiseaseCertificateHolders: MetricConfig = {
  "key": "chronic-childhood-disease-certificate-holders",
  "title": "小児慢性特定疾患の受診券を持つ人の数",
  "unit": "人",
  "category": "socialsecurity",
  "description": "小児がんや慢性の心臓病などの治療費の助成を受けるための、小児慢性特定疾患医療受診券を持つ人の数。",
  "note": "2005年に法律にもとづく制度に変わる前の制度の値で、対象の病気が今の制度とは異なる。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「地域保健事業報告（保健所運営報告）」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450030",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "小児慢性特定疾患の受診券を持つ人の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450030",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000002384210",
        "table": "9_小児慢性特定疾患医療受診券を所持している人の数，性・年齢階級×都道府県ー１３大都市・中核市（再掲）別",
        "valueColumn": "地域保健事業報告/小児慢性特定疾患医療受診券を所持している人の数,性・年齢階級×都道府県ー13大都市・中核市(再掲)別/総数",
        "dataYear": "1997〜1998年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450030 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric chronic-childhood-disease-certificate-holders --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric chronic-childhood-disease-certificate-holders --src-dir /tmp/stats47-estat-files --write-local --out /tmp/chronic-childhood-disease-certificate-holders.json"
      }
    },
    "displayName": "厚生労働省「地域保健事業報告（保健所運営報告）」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450030"
  },
  "seriesEnd": {
    "lastYear": 1998,
    "reason": "地域保健事業報告は1999年度から地域保健・老人保健事業報告に統合され、e-Stat の表計算ファイルは1998年度まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1997,
    "to": 1998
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
  "surveyId": "public-health-center-report",
  "isActive": false
};
