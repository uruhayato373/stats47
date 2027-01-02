import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const railTravelTimeToTokyo: MetricConfig = {
  "key": "rail-travel-time-to-tokyo",
  "title": "鉄道で東京へ行くのにかかる時間",
  "unit": "分",
  "category": "tourism",
  "description": "県内から東京都まで、鉄道を主に使って行くときの所要時間。",
  "note": "県を代表する地点どうしの目安。埼玉県・千葉県・神奈川県・沖縄県は値が無く、北海道は4つの地域に分けて公表されているため含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「全国幹線旅客純流動調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600465",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "鉄道で東京へ行くのにかかる時間の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600465",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040193140",
        "table": "代表交通機関別都道府県間_OD別所要時間",
        "valueColumn": "東京",
        "dataYear": "2005〜2015年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00600465 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric rail-travel-time-to-tokyo --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric rail-travel-time-to-tokyo --src-dir /tmp/stats47-estat-files --write-local --out /tmp/rail-travel-time-to-tokyo.json"
      }
    },
    "displayName": "国土交通省「全国幹線旅客純流動調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600465"
  },
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "この調査の県別の表は2015年の回が最新"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2005, 2010, 2015]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "intercity-passenger-flow-survey",
  "isActive": false
};
