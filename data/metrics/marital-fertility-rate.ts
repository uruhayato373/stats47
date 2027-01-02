import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const maritalFertilityRate: MetricConfig = {
  "key": "marital-fertility-rate",
  "title": "結婚している女性の出生率",
  "subtitle": "15〜49歳の有配偶の女性千人当たり",
  "denominator": { "kind": "person", "per": 1000, "scope": "15〜49歳の有配偶の女性" },
  "unit": "人",
  "category": "population",
  "description": "結婚している15〜49歳の女性1,000人当たりの、1年間に生まれた子の数。",
  "note": "結婚している夫婦の子だけを数える。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「人口動態統計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450013",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "結婚している女性の出生率（15〜49歳の有配偶の女性千人当たり）の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450013",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040484212",
        "table": "8_嫡出出生数・有配偶出生率（有配偶女性人口千対），都道府県（特別区－指定都市再掲）・年次別 －平成17・22・27・令和２(2005・10・15・20)年－",
        "valueColumn": "有配偶出生率1)/令和2年",
        "dataYear": "1995〜2020年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450013.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric marital-fertility-rate --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric marital-fertility-rate --src-dir /tmp/stats47-estat-files --write-local --out /tmp/marital-fertility-rate.json"
      }
    },
    "displayName": "厚生労働省「人口動態統計」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450013"
  },
  "seriesEnd": {
    "lastYear": 2020,
    "reason": "国勢調査の年だけ計算する値で、2020年が最新の国勢調査の確定値による回である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [1995, 2000, 2005, 2010, 2015, 2020]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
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
