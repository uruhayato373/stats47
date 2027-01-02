import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const welfareOfficePublicHealthNurseCount: MetricConfig = {
  "key": "welfare-office-public-health-nurse-count",
  "title": "福祉事務所の専任の保健師の数",
  "subtitle": "政令市・中核市の分を除く",
  "unit": "人",
  "category": "socialsecurity",
  "description": "福祉事務所に専任で配置されている保健師の数。",
  "note": "県の値は指定都市と中核市の福祉事務所を含まない（調査が別に集計している）。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「福祉事務所人員体制調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450304",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "福祉事務所の専任の保健師の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450304",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031626544",
        "table": "8_保健師配置数、（総数・郡部・市部）・専任・兼任・非常勤・都道府県－指定都市－中核市別",
        "valueColumn": "総数/専任",
        "dataYear": "2016年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450304 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric welfare-office-public-health-nurse-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric welfare-office-public-health-nurse-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/welfare-office-public-health-nurse-count.json"
      }
    },
    "displayName": "厚生労働省「福祉事務所人員体制調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450304"
  },
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "福祉事務所の人員体制の調査は不定期で、e-Stat にある最も新しい回は2016年"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
    "to": 2016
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
  "surveyId": "welfare-office-staffing-survey",
  "isActive": false
};
