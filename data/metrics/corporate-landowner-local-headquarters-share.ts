import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const corporateLandownerLocalHeadquartersShare: MetricConfig = {
  "key": "corporate-landowner-local-headquarters-share",
  "title": "県内に土地を持つ法人のうち県内に本社がある割合",
  "unit": "％",
  "category": "economy",
  "description": "県内に土地を所有している法人のうち、同じ県内に本社がある法人の割合。",
  "note": "土地のある県で数えたもの。面積ではなく法人の数でみた割合。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「法人建物調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600480",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "県内に土地を持つ法人のうち県内に本社がある割合の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600480",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000007376626",
        "table": "付表",
        "valueColumn": "土地所有率(%)/平成20年",
        "dataYear": "1998〜2008年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00600480 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric corporate-landowner-local-headquarters-share --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric corporate-landowner-local-headquarters-share --src-dir /tmp/stats47-estat-files --write-local --out /tmp/corporate-landowner-local-headquarters-share.json"
      }
    },
    "displayName": "国土交通省「法人建物調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600480"
  },
  "seriesEnd": {
    "lastYear": 2008,
    "reason": "この統計表は2008年の回を最後に同じ形では公表されていない"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [1998, 2003, 2008]
  },
  "yearFormat": "calendar",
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
  "surveyId": "corporate-building-survey",
  "isActive": false
};
