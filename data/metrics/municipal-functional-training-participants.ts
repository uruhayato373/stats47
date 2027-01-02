import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const municipalFunctionalTrainingParticipants: MetricConfig = {
  "key": "municipal-functional-training-participants",
  "title": "市町村の機能訓練を受けた人の数",
  "unit": "人",
  "category": "socialsecurity",
  "description": "病気やけがで心身の機能が低下した人などに市町村が行った機能訓練（リハビリ）を受けた人の実人数。",
  "note": "市町村が行った事業の実績で、勤め先や個人で受けた分は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「老人保健事業報告」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450031",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "市町村の機能訓練を受けた人の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450031",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000002384241",
        "table": "15_機能訓練の被指導実人員－延人員別，年齢階級・都道府県－１３大都市・中核市（再掲）別",
        "valueColumn": "老人保健事業報告/機能訓練の被指導実人員-延人員別,年齢階級・都道府県-13大都市・中核市(再掲)別/被指導実人員/総数",
        "dataYear": "1996〜1998年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450031 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric municipal-functional-training-participants --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric municipal-functional-training-participants --src-dir /tmp/stats47-estat-files --write-local --out /tmp/municipal-functional-training-participants.json"
      }
    },
    "displayName": "厚生労働省「老人保健事業報告」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450031"
  },
  "seriesEnd": {
    "lastYear": 1998,
    "reason": "老人保健事業報告は1999年度から地域保健・老人保健事業報告に統合され、e-Stat の表計算ファイルは1998年度まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1996,
    "to": 1998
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
  "surveyId": "elderly-health-project-report",
  "isActive": false
};
