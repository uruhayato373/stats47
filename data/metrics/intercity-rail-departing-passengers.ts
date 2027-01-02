import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const intercityRailDepartingPassengers: MetricConfig = {
  "key": "intercity-rail-departing-passengers",
  "title": "県内から新幹線や特急で出発した人の延べ人数",
  "unit": "千人",
  "category": "tourism",
  "description": "県内を出発地として、新幹線や特急などの幹線の鉄道を利用した1年間の延べ人数。",
  "note": "新幹線や在来線の特急などの列車の乗客に聞いた調査を、1年間の人数に直した推計。県内だけの移動も含む。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「幹線鉄道旅客流動実態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600690",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "県内から新幹線や特急で出発した人の延べ人数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600690",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031561675",
        "table": "平成２７年度 片道･往復別都道府県間相互発着表",
        "valueColumn": "都道府県間相互発着表(片道平休年拡大値)・H27/(単位:千人)/合計",
        "dataYear": "2015年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00600690 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric intercity-rail-departing-passengers --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric intercity-rail-departing-passengers --src-dir /tmp/stats47-estat-files --write-local --out /tmp/intercity-rail-departing-passengers.json"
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
  "surveyId": "intercity-rail-passenger-survey",
  "isActive": false
};
