import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ageAdjustedGallbladderBileDuctCancerDeathRateFemale: MetricConfig = {
  "key": "age-adjusted-gallbladder-bile-duct-cancer-death-rate-female",
  "title": "胆のう・胆道がんの年齢調整死亡率",
  "subtitle": "女性・人口10万人当たり",
  "denominator": { "kind": "population", "per": 100000 },
  "unit": "人",
  "category": "socialsecurity",
  "description": "胆のうや胆管のがんで亡くなった女性の、人口10万人当たりの数。高齢者が多い県でも比べられるように、年齢構成の違いをならした値。",
  "note": "平成27年モデル人口を基準にする。1995年に死因の決め方が変わり、その前後は単純に比べられない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「人口動態統計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450013",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "胆のう・胆道がんの年齢調整死亡率（女性・人口10万人当たり）の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450013",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000040249570",
        "table": "10_都道府県別年齢調整死亡率・年齢階級別死亡率（人口10万対），胆のう及びその他の胆道の悪性新生物・男女別",
        "valueColumn": "胆のう・胆道がんの年齢調整死亡率",
        "dataYear": "1980〜2020年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450013.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric age-adjusted-gallbladder-bile-duct-cancer-death-rate-female --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric age-adjusted-gallbladder-bile-duct-cancer-death-rate-female --src-dir /tmp/stats47-estat-files --write-local --out /tmp/age-adjusted-gallbladder-bile-duct-cancer-death-rate-female.json"
      }
    },
    "displayName": "厚生労働省「人口動態統計」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450013"
  },
  "seriesEnd": {
    "lastYear": 2020,
    "reason": "都道府県別の年齢調整死亡率は5年に1度の公表で、2020年が e-Stat にある最新の回である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020]
  },
  "yearFormat": "calendar",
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
  "surveyId": "vital-statistics",
  "isActive": false
};
