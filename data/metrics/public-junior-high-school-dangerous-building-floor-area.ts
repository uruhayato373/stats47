import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicJuniorHighSchoolDangerousBuildingFloorArea: MetricConfig = {
  "key": "public-junior-high-school-dangerous-building-floor-area",
  "title": "公立中学校の危険校舎の面積",
  "unit": "m²",
  "category": "educationsports",
  "description": "公立中学校の校舎のうち、老朽化して構造上危険な状態にあると判定された床面積の合計。",
  "note": "毎年5月1日現在の値。公立の学校だけで、市町村立と県立などを含む。耐力度の調査などで判定を受けた分だけを数えるため、調査を進めた県ほど多くなることがある。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "文部科学省「公立学校施設の実態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400101",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "公立中学校の危険校舎の面積の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00400101",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040426140",
        "table": "12_都道府県別建物の実態_中学校",
        "valueColumn": "都道府県別建物の実態/危険面積/校舎/計/m2",
        "dataYear": "2021〜2025年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00400101.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric public-junior-high-school-dangerous-building-floor-area --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric public-junior-high-school-dangerous-building-floor-area --src-dir /tmp/stats47-estat-files --write-local --out /tmp/public-junior-high-school-dangerous-building-floor-area.json"
      }
    },
    "displayName": "文部科学省「公立学校施設の実態調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400101"
  },
  "seriesEnd": {
    "lastYear": 2025,
    "reason": "この調査の県別の表は、2025年の回が e-Stat にある最新の回である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2021,
    "to": 2025
  },
  "yearFormat": "calendar",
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
  "surveyId": "public-school-facilities-survey",
  "isActive": false
};
