import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mentalHealthSupportGroupAssistanceCount: MetricConfig = {
  "key": "mental-health-support-group-assistance-count",
  "title": "患者会や家族会への保健所の支援件数",
  "unit": "件",
  "category": "socialsecurity",
  "description": "精神障害のある人の患者会や家族会、断酒会などの活動を保健所が支援した件数。",
  "note": "保健所が行った事業の実績で、市町村が行った分は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「地域保健事業報告（保健所運営報告）」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450030",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "患者会や家族会への保健所の支援件数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450030",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000002384185",
        "table": "32_保健所が実施した精神保健福祉の組織育成支援件数，組織の種類×都道府県ー１３大都市・中核市（再掲）別",
        "valueColumn": "地域保健事業報告/保健所が実施した精神保健福祉の組織育成支援件数,組織の種類×都道府県ー13大都市・中核市(再掲)別/総数",
        "dataYear": "1997〜1998年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450030 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric mental-health-support-group-assistance-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric mental-health-support-group-assistance-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/mental-health-support-group-assistance-count.json"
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
  "surveyId": "public-health-center-report",
  "isActive": false
};
