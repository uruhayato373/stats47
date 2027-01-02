import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const forestInsuranceDamageArea: MetricConfig = {
  "key": "forest-insurance-damage-area",
  "title": "森林保険の支払い対象となった被害の面積",
  "unit": "ha",
  "category": "agriculture",
  "description": "森林国営保険の支払いの対象になった森林の損害面積。",
  "note": "火災・気象災・噴火災の合計。保険に入った森林の分だけ。大雪や台風のある年は大きく変わる。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「森林国営保険事業統計書」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00501006",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "森林保険の支払い対象となった被害の面積の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00501006",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031359811",
        "table": "事業統計表 平成26年度都道府県別森林国営保険損害てん補状況_6_保険事故（火災・気象災・噴火災）合計",
        "valueColumn": "損害面積(ha)/合計",
        "dataYear": "2003〜2014年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00501006 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric forest-insurance-damage-area --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric forest-insurance-damage-area --src-dir /tmp/stats47-estat-files --write-local --out /tmp/forest-insurance-damage-area.json"
      }
    },
    "displayName": "農林水産省「森林国営保険事業統計書」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00501006"
  },
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "この事業統計書の統計表は2014年度 (平成26年度) の版を最後に e-Stat に無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2014
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "national-forest-insurance-statistics",
  "isActive": false
};
