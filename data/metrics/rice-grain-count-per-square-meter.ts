import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const riceGrainCountPerSquareMeter: MetricConfig = {
  "key": "rice-grain-count-per-square-meter",
  "title": "水稲の1㎡当たりのもみの数",
  "unit": "粒",
  "category": "agriculture",
  "description": "田んぼ1㎡に実ったもみの総数。もとの表は100粒単位で載せている。",
  "note": "特定作物統計の「水稲作況標本筆調査」の成績。作柄を見るために選んだ田で測った平均で、標本が置かれていない県（東京都・沖縄県など）は値が無い。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「作物統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500221",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "水稲の1㎡当たりのもみの数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500221",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000014311380",
        "table": "全国農業地域別・都道府県別累年統計表（平成18年産～22年産）（2012年3月29日公表）_1_米_水稲の収量構成要素（水稲作況標本筆調査成績）_１m2当たり全もみ数",
        "valueColumn": "単位:百粒",
        "dataYear": "2000〜2010年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500221.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric rice-grain-count-per-square-meter --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric rice-grain-count-per-square-meter --src-dir /tmp/stats47-estat-files --write-local --out /tmp/rice-grain-count-per-square-meter.json"
      }
    },
    "displayName": "農林水産省「作物統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500221"
  },
  "seriesEnd": {
    "lastYear": 2010,
    "reason": "この表の形で e-Stat にある表計算ファイルは2010年産の分が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2000,
    "to": 2010
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "crop-statistics",
  "isActive": false
};
