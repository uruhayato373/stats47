import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const workInjuryPneumoconiosisPensionRecipients: MetricConfig = {
  "key": "work-injury-pneumoconiosis-pension-recipients",
  "title": "じん肺で労災保険の傷病年金を受けている人の数",
  "unit": "人",
  "category": "socialsecurity",
  "description": "粉じんを吸い続けて肺が硬くなる「じん肺」が治らず、労災保険の傷病年金を受けている人の数。鉱山やトンネル工事の多かった県に多い。",
  "note": "年度末の人数。県は、年金を支払う労働局で分ける。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「労働者災害補償保険事業年報」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450582",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "じん肺で労災保険の傷病年金を受けている人の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450582",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040270760",
        "table": "7_7-8",
        "valueColumn": "年金受給者数(都道府県別)/傷病補償年金/じん肺",
        "dataYear": "2019〜2024年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450582.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric work-injury-pneumoconiosis-pension-recipients --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric work-injury-pneumoconiosis-pension-recipients --src-dir /tmp/stats47-estat-files --write-local --out /tmp/work-injury-pneumoconiosis-pension-recipients.json"
      }
    },
    "displayName": "厚生労働省「労働者災害補償保険事業年報」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450582"
  },
  "seriesEnd": {
    "lastYear": 2024,
    "reason": "労働者災害補償保険事業年報の2024年度の回が e-Stat にある最新の回"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2019,
    "to": 2024
  },
  "yearFormat": "fiscal",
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
  "surveyId": "workers-compensation-annual-report",
  "isActive": false
};
