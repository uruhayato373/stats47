import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const uTurnRateByBirthPrefecture: MetricConfig = {
  "key": "u-turn-rate-by-birth-prefecture",
  "title": "Uターン率",
  "subtitle": "県外で暮らした人のうち、生まれた県に戻った人の割合",
  "description": "その県で生まれて県外に住んだことがある人のうち、いま生まれた県に住んでいる人の割合。",
  "note": "2023年7月1日現在の標本調査で、県ごとの小さな差は誤差のことがある。生まれた県ごとの集計で、いま住んでいる県の集計ではない。県外に住んだことがあるか分からない人は計算に入れていない。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国立社会保障・人口問題研究所「第9回人口移動調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450432",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "出生地の都道府県別の「県外移動経験者に占めるUターン者の割合」を読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450432",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040267794",
        "table": "表79-1 都道府県Uターン者（男女別、年齢別、出生地の都道府県別）",
        "valueColumn": "(再掲) 県外移動経験者に占めるUターン者の割合",
        "dataYear": "2023年",
        "accessedAt": "2026-12-25",
        "extraction": "ファイルをSHA-256で照合し、見出しと県名の並びを確かめて読む（packages/ops/src/open-data/ingest-source-files.mjs）。",
        "verification": "公表の割合が、同じ行のUターンと非Uターンの割合から計算した値と0.2ポイント以内で一致することを47都道府県で確認。2016年の調査との相関は0.84。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric u-turn-rate-by-birth-prefecture --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric u-turn-rate-by-birth-prefecture --src-dir /tmp/stats47-source-files --write-local --out /tmp/u-turn-rate-by-birth-prefecture.json"
      }
    },
    "displayName": "国立社会保障・人口問題研究所「第9回人口移動調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450432"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2023
  },
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "national-migration-survey",
  "isActive": true
};
