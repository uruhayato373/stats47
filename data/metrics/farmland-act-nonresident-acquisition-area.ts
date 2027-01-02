import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmlandActNonresidentAcquisitionArea: MetricConfig = {
  "key": "farmland-act-nonresident-acquisition-area",
  "title": "市町村の外に住む人が取得した農地の面積",
  "unit": "ha",
  "category": "agriculture",
  "description": "耕作を目的に農地法第3条の許可を受けた農地の権利移動のうち、その農地のある市町村の外に住む人が権利を得た1年間の面積。",
  "note": "売買のほか贈与や貸し借りを含む。農業経営基盤強化促進法による移動と相続は含まない。該当の無い県は値を載せていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「農地の権利移動・借賃等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500601",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "市町村の外に住む人が取得した農地の面積の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500601",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000010698769",
        "table": "農地法による権利移動の総数編（都道府県別、ブロック別）_1_法第３条許可による農地移動_法第３条許可による権利の設定・移転（農地）の合計",
        "valueColumn": "許可面積(ha)/うち市町村外居住者の取得/5号(下限)該当",
        "dataYear": "2003〜2009年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500601 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric farmland-act-nonresident-acquisition-area --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric farmland-act-nonresident-acquisition-area --src-dir /tmp/stats47-estat-files --write-local --out /tmp/farmland-act-nonresident-acquisition-area.json"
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
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "farmland-transfer-survey",
  "isActive": false
};
