import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const sawmillRoundwoodConsumptionVolume: MetricConfig = {
  "key": "sawmill-roundwood-consumption-volume",
  "title": "製材工場が使った丸太の量",
  "unit": "千m³",
  "category": "agriculture",
  "description": "製材工場が製材品を作るために1年間に消費した素材（丸太）の量。",
  "note": "木材需給報告書の長期累年統計。入荷した量ではなく、実際に使った量を数えている。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「木材需給報告書」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500219",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "製材工場が使った丸太の量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500219",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000007056887",
        "table": "木材需給報告書_5_製材用素材の入荷量・消費量及び製材品の生産量・出荷量累年統計_北海道(昭和35年～平成25年)",
        "valueColumn": "製材用素材/消費量/千m3",
        "dataYear": "2001〜2013年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500219.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric sawmill-roundwood-consumption-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric sawmill-roundwood-consumption-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/sawmill-roundwood-consumption-volume.json"
      }
    },
    "displayName": "農林水産省「木材需給報告書」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500219"
  },
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "この統計の長期累年の表は2013年を最後に e-Stat に無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2001,
    "to": 2013
  },
  "yearFormat": "calendar",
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
  "surveyId": "wood-supply-demand-report",
  "isActive": false
};
