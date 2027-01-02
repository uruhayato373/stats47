import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryFullTimeHouseholdCount: MetricConfig = {
  "key": "fishery-full-time-household-count",
  "title": "漁業だけで暮らしを立てる個人経営の世帯数",
  "unit": "世帯",
  "category": "agriculture",
  "description": "個人で漁業を営む世帯のうち、自分の家の漁業だけを仕事にしている専業の世帯の数。",
  "note": "海に面した39都道府県が対象の漁業構造動態調査の値。全部を調べる漁業センサスの年（1993年・1998年）の値も同じ表に含む。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「漁業構造動態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500213",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "漁業だけで暮らしを立てる個人経営の世帯数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500213",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000001210383",
        "table": "平成14年統計表 都道府県編_1_漁業世帯数",
        "valueColumn": "個人漁業経営体/専業(自営漁業のみ)",
        "dataYear": "2001〜2002年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500213.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric fishery-full-time-household-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric fishery-full-time-household-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/fishery-full-time-household-count.json"
      }
    },
    "displayName": "農林水産省「漁業構造動態調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500213"
  },
  "seriesEnd": {
    "lastYear": 2002,
    "reason": "この調査の都道府県別の表計算ファイルは2002年の結果が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2001,
    "to": 2002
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
  "surveyId": "fishery-structure-dynamics-survey",
  "isActive": false
};
