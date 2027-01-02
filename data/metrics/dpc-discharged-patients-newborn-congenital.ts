import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dpcDischargedPatientsNewbornCongenital: MetricConfig = {
  "key": "dpc-discharged-patients-newborn-congenital",
  "title": "新生児の病気と生まれつきの病気で入院し退院した患者の数",
  "unit": "件",
  "category": "socialsecurity",
  "description": "入院費を病気の分類ごとに決める方式（DPC）の調査に参加する病院から、1年度に退院した患者のうち、新生児の病気と生まれつきの病気（低出生体重など）が主な病気だった人の延べ件数。",
  "note": "病院のある県で数える。調査に参加していない病院と診療所は含まない。同じ人が2回入院すれば2件と数える。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「DPC導入の影響評価に係る調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450386",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "新生児の病気と生まれつきの病気で入院し退院した患者の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450386",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000032089517",
        "table": "資料１_（１８）医療圏別MDC患者数",
        "valueColumn": "件数/MDC14",
        "dataYear": "2014〜2019年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450386.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric dpc-discharged-patients-newborn-congenital --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric dpc-discharged-patients-newborn-congenital --src-dir /tmp/stats47-estat-files --write-local --out /tmp/dpc-discharged-patients-newborn-congenital.json"
      }
    },
    "displayName": "厚生労働省「DPC導入の影響評価に係る調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450386"
  },
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "県を合計できる医療圏別の表は、表計算ファイルでは2019年度が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2019
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "dpc-introduction-impact-survey",
  "isActive": false
};
