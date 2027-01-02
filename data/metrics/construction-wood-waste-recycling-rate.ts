import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const constructionWoodWasteRecyclingRate: MetricConfig = {
  "key": "construction-wood-waste-recycling-rate",
  "title": "建設発生木材の再資源化・縮減率",
  "unit": "％",
  "category": "construction",
  "description": "工事の現場から運び出した木材のうち、チップなどに再び使ったか、焼却で量を減らしたものの割合。",
  "note": "工事の場所のある都道府県で数える。一定の規模以上の工事を調べ、残りを推計した値。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「建設副産物実態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600010",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "建設発生木材の再資源化・縮減率の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600010",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040556480",
        "table": "工事場所別−建設廃棄物の再資源化等率",
        "valueColumn": "搬出量ベース/再資源化等(縮減を含む)/率/小計/(10)/(4)",
        "dataYear": "2005〜2024年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00600010.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric construction-wood-waste-recycling-rate --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric construction-wood-waste-recycling-rate --src-dir /tmp/stats47-estat-files --write-local --out /tmp/construction-wood-waste-recycling-rate.json"
      }
    },
    "displayName": "国土交通省「建設副産物実態調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600010"
  },
  "seriesEnd": {
    "lastYear": 2024,
    "reason": "この調査の最も新しい回が2024年度である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2005, 2008, 2012, 2018, 2024]
  },
  "yearFormat": "fiscal",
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
  "surveyId": "construction-byproduct-survey",
  "isActive": false
};
