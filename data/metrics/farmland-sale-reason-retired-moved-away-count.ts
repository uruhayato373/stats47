import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmlandSaleReasonRetiredMovedAwayCount: MetricConfig = {
  "key": "farmland-sale-reason-retired-moved-away-count",
  "title": "農業をやめて転出した人が売った農地の件数",
  "unit": "件",
  "category": "agriculture",
  "description": "農地法第3条の許可を受けた農地の売買のうち、農業を廃止し、ほかの市町村へ転出した人が売った1年間の件数。",
  "note": "農業経営基盤強化促進法による移動と相続は含まない。該当の無い県は値を載せていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「農地の権利移動・借賃等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500601",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "農業をやめて転出した人が売った農地の件数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500601",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000010698791",
        "table": "農地法による権利移動の各種構成別編（都道府県別、ブロック別）_1_自作地有償所有権移転の経営農地規模別・事由別・譲受人の借入農地規模別構成_事由別移動件数・面積_譲渡人の種類別（件数）",
        "valueColumn": "譲渡人個人/農業廃止/他市町村/へ転出",
        "dataYear": "2003〜2009年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500601 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric farmland-sale-reason-retired-moved-away-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric farmland-sale-reason-retired-moved-away-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/farmland-sale-reason-retired-moved-away-count.json"
      }
    },
    "displayName": "農林水産省「農地の権利移動・借賃等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500601"
  },
  "seriesEnd": {
    "lastYear": 2009,
    "reason": "この調査の統計表は2009年の回を最後に e-Stat に無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2009
  },
  "yearFormat": "calendar",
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
  "surveyId": "farmland-transfer-survey",
  "isActive": false
};
