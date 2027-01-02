import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const intercityTripsToTokyoByResidents: MetricConfig = {
  "key": "intercity-trips-to-tokyo-by-residents",
  "title": "東京へ旅行や出張をした県民の延べ人数",
  "unit": "千人",
  "category": "tourism",
  "description": "県内に住む人が、旅行や出張などで東京都へ移動した1年間の延べ人数。",
  "note": "通勤・通学を除いて都道府県をまたぐ移動を推計したもの。首都圏・中京圏・近畿圏の中どうしの移動は含まない。北海道は4つの地域に分けて公表されていて値が無い。東京都・埼玉県・千葉県・神奈川県も値が無い。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「全国幹線旅客純流動調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600465",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "東京へ旅行や出張をした県民の延べ人数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600465",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040193111",
        "table": "代表交通機関別流動表_居住地－旅行先（50府県）純流動表（年間）",
        "valueColumn": "東京",
        "dataYear": "2010〜2015年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00600465 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric intercity-trips-to-tokyo-by-residents --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric intercity-trips-to-tokyo-by-residents --src-dir /tmp/stats47-estat-files --write-local --out /tmp/intercity-trips-to-tokyo-by-residents.json"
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
    "years": [2010, 2015]
  },
  "yearFormat": "fiscal",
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
  "surveyId": "intercity-passenger-flow-survey",
  "isActive": false
};
