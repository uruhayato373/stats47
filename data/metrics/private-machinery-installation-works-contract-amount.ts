import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const privateMachineryInstallationWorksContractAmount: MetricConfig = {
  "key": "private-machinery-installation-works-contract-amount",
  "title": "民間の機械装置の工事の請負契約額",
  "unit": "百万円",
  "category": "construction",
  "description": "民間の企業などが1年度に発注した工事のうち、工場などに機械や装置を据え付ける工事の契約額の合計。",
  "note": "工事をした場所のある都道府県で数え、建設業者の所在地ではない。土木工事と機械装置の工事は1件500万円以上、建築工事は1件5億円以上を対象に、調べた業者の回答から推計した値。推計の方法が変わる前の2020年度までは含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「建設工事受注動態統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600130",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "民間の機械装置の工事の請負契約額の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600130",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040456415",
        "table": "39_工事種類別、施工都道府県別／工事件数、請負契約額、１件当たりの請負契約額（工事区分別）",
        "valueColumn": "-工事件数,請負契約額,1件当たりの請負契約額(工事区分別)/工事区分/総数/請負契約額/(百万円)",
        "dataYear": "2021〜2025年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00600130.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric private-machinery-installation-works-contract-amount --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric private-machinery-installation-works-contract-amount --src-dir /tmp/stats47-estat-files --write-local --out /tmp/private-machinery-installation-works-contract-amount.json"
      }
    },
    "displayName": "国土交通省「建設工事受注動態統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600130"
  },
  "seriesEnd": {
    "lastYear": 2025,
    "reason": "毎年度公表されている最新の年度である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2021,
    "to": 2025
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "construction-orders-statistics",
  "isActive": false
};
