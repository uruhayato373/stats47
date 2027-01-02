import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mentalHealthConsultationVisits: MetricConfig = {
  "key": "mental-health-consultation-visits",
  "title": "精神保健福祉の相談を受けた延べ人数",
  "unit": "人",
  "category": "socialsecurity",
  "description": "保健所と市町村が受けた精神保健福祉の相談の延べ人数。",
  "note": "保健所と市町村が行った事業の実績で、病院などが独自に行った分は含まない。同じ人が複数回受けると、その回数だけ数える。デイケアと訪問指導は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「地域保健事業報告（保健所運営報告）」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450030",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "精神保健福祉の相談を受けた延べ人数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450030",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000002384147",
        "table": "16_保健所及び市町村が実施した精神保健福祉相談等を受けた人の数，性・実人員ー延人員×都道府県ー１３大都市・中核市（再掲）別",
        "valueColumn": "平成10年度/保健所及び市町村が実施した精神保健福祉相談等を受けた人の数,性・実人員ー延人員×都道府県ー13大都市・中核市(再掲)別/(再掲)相談/総数/延人員",
        "dataYear": "1997〜1998年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450030 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric mental-health-consultation-visits --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric mental-health-consultation-visits --src-dir /tmp/stats47-estat-files --write-local --out /tmp/mental-health-consultation-visits.json"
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
  "surveyId": "public-health-center-report",
  "isActive": false
};
