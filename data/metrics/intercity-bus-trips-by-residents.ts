import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const intercityBusTripsByResidents: MetricConfig = {
  "key": "intercity-bus-trips-by-residents",
  "title": "バスで県外へ旅行や出張をした県民の延べ人数",
  "unit": "千人",
  "category": "tourism",
  "description": "県内に住む人が、主に高速バスや貸切バスなどを使って県外へ移動した1年間の延べ人数。",
  "note": "通勤・通学を除いて都道府県をまたぐ移動を推計したもの。首都圏・中京圏・近畿圏の中どうしの移動は含まない。北海道は4つの地域に分けて公表されていて値が無い。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「全国幹線旅客純流動調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600465",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "バスで県外へ旅行や出張をした県民の延べ人数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600465",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040193111",
        "table": "代表交通機関別流動表_居住地－旅行先（50府県）純流動表（年間）",
        "valueColumn": "合計",
        "dataYear": "2005〜2015年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00600465 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric intercity-bus-trips-by-residents --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric intercity-bus-trips-by-residents --src-dir /tmp/stats47-estat-files --write-local --out /tmp/intercity-bus-trips-by-residents.json"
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
  "surveyId": "intercity-passenger-flow-survey",
  "isActive": false
};
