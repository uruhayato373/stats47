import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const publicConstructionContractAmount: MetricConfig = {
  "key": "public-construction-contract-amount",
  "title": "公共工事の請負契約額",
  "subtitle": "施工都道府県別・1件500万円以上",
  "description": "建設工事受注動態統計調査の公共機関から受注した1件500万円以上の工事について、施工都道府県別に集計した年度計です。",
  "note": "建設業者の所在地別の完成工事高とは地域帰属・時点が異なります。小額工事や民間受注を含む公共投資総額ではありません。",
  "unit": "百万円",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010103",
    "cdCat01": "C3308",
    "displayName": "社会・人口統計体系（原典：建設工事受注動態統計調査）",
    "url": "https://www.e-stat.go.jp/koumoku/koumoku_teigi/C"
  },
  "entities": [
    "prefecture"
  ],
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "supplementalSources": [
    {
      "years": [2025],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "国土交通省「建設工事受注動態統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600130",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "from": 2014,
    "to": 2025
  },
  "yearFormat": "fiscal",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
