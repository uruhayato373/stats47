import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const landPurchaseOutOfPrefectureBuyerShare: MetricConfig = {
  "key": "land-purchase-out-of-prefecture-buyer-share",
  "title": "県外の買主が占める土地取引の割合",
  "unit": "％",
  "category": "construction",
  "description": "県内で売買された土地の取引額のうち、ほかの都道府県に住所のある買主が買った分の割合。",
  "note": "登記の移転をもとにした買主への調査の集計で、県内のすべての取引額ではない。大きな取引があると年ごとに大きく変わる。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「土地保有移動調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600490",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "県外の買主が占める土地取引の割合の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600490",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031808480",
        "table": "３ 金額ベース集計_3-11_取引土地所在地都道府県区分別－買主所在地と取引土地所在地の関係別土地取引割合",
        "valueColumn": "(単位)%/取引割合/買主所在地と取引土地所在地の関係/その他の都道府県",
        "dataYear": "2014〜2018年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00600490 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric land-purchase-out-of-prefecture-buyer-share --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric land-purchase-out-of-prefecture-buyer-share --src-dir /tmp/stats47-estat-files --write-local --out /tmp/land-purchase-out-of-prefecture-buyer-share.json"
      }
    },
    "displayName": "国土交通省「土地保有移動調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600490"
  },
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "この調査の統計表は2018年の回を最後に e-Stat に無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2014, 2015, 2017, 2018]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "land-ownership-transfer-survey",
  "isActive": false
};
