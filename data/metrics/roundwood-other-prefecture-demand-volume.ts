import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const roundwoodOtherPrefectureDemandVolume: MetricConfig = {
  "key": "roundwood-other-prefecture-demand-volume",
  "title": "工場に入る他県産の丸太の量",
  "unit": "千m³",
  "category": "agriculture",
  "description": "県内の工場に1年間に入荷した素材（丸太）のうち、ほかの都道府県で生産された国産の丸太の量。",
  "note": "木材需給報告書の長期累年統計。県内の製材・合板・木材チップなどの工場に入った量で、丸太が切り出された県ではなく工場のある県で数えている。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「木材需給報告書」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500219",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "工場に入る他県産の丸太の量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500219",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000007056694",
        "table": "木材需給報告書_1_主要需要部門別自県・他県・外材別素材入荷量累年統計_北海道(昭和35年～平成25年)",
        "valueColumn": "総数/国産材/他県材/千m3",
        "dataYear": "1960〜2013年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500219.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric roundwood-other-prefecture-demand-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric roundwood-other-prefecture-demand-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/roundwood-other-prefecture-demand-volume.json"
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
    "from": 1960,
    "to": 2013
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
  "surveyId": "wood-supply-demand-report",
  "isActive": false
};
