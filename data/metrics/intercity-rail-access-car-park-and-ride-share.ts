import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const intercityRailAccessCarParkAndRideShare: MetricConfig = {
  "key": "intercity-rail-access-car-park-and-ride-share",
  "title": "新幹線や特急の駅まで車で行き駐車する人の割合",
  "unit": "％",
  "category": "tourism",
  "description": "県内を出発して新幹線や特急などを利用した人のうち、自分の車で行って駅の近くの駐車場に止めた人の割合。",
  "note": "列車の乗客に聞いた調査の推計。鉄道だけで駅まで行った人は、この割合の計算に入っていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「幹線鉄道旅客流動実態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600690",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "新幹線や特急の駅まで車で行き駐車する人の割合の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600690",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031561771",
        "table": "平成２７年度 アクセス・イグレス別交通機関比率",
        "valueColumn": "出発地別アクセス交通手段構成比(平休年)(平成27年度)/乗用車(駐車場利用)",
        "dataYear": "2015年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00600690 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric intercity-rail-access-car-park-and-ride-share --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric intercity-rail-access-car-park-and-ride-share --src-dir /tmp/stats47-estat-files --write-local --out /tmp/intercity-rail-access-car-park-and-ride-share.json"
      }
    },
    "displayName": "国土交通省「幹線鉄道旅客流動実態調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600690"
  },
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "この調査の県別の表は2015年が最新"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2015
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
  "surveyId": "intercity-rail-passenger-survey",
  "isActive": false
};
