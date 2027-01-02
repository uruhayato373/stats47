import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mentalHealthCommunityExchangeParticipants: MetricConfig = {
  "key": "mental-health-community-exchange-participants",
  "title": "精神障害のある人と地域住民の交流会に参加した延べ人数",
  "unit": "人",
  "category": "socialsecurity",
  "description": "保健所と市町村が開いた、精神障害のある人と地域住民の交流会に参加した人の延べ人数。",
  "note": "保健所と市町村が行った事業の実績で、病院などが独自に行った分は含まない。同じ人が複数回受けると、その回数だけ数える。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「地域保健事業報告（保健所運営報告）」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450030",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "精神障害のある人と地域住民の交流会に参加した延べ人数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450030",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000002384148",
        "table": "17_保健所及び市町村が実施した精神保健福祉の普及啓発のための教室等の数及び参加した人の延数，開催内容・開催回数ー参加延人員×都道府県ー１３大都市・中核市（再掲）別",
        "valueColumn": "平成10年度/地域住民と精神障害者との地域交流会/参加延人員",
        "dataYear": "1997〜1998年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450030 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric mental-health-community-exchange-participants --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric mental-health-community-exchange-participants --src-dir /tmp/stats47-estat-files --write-local --out /tmp/mental-health-community-exchange-participants.json"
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
