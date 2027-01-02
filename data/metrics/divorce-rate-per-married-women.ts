import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const divorceRatePerMarriedWomen: MetricConfig = {
  "key": "divorce-rate-per-married-women",
  "title": "結婚している女性の離婚率",
  "subtitle": "有配偶の女性千人当たり",
  "denominator": { "kind": "person", "per": 1000, "scope": "有配偶の女性" },
  "unit": "件",
  "category": "population",
  "description": "結婚している女性1,000人当たりの、1年間の離婚件数。",
  "note": "国勢調査の年だけ計算する値。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「人口動態統計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450013",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "結婚している女性の離婚率（有配偶の女性千人当たり）の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450013",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000002507840",
        "table": "18_有配偶離婚率（男子・女子有配偶人口千対），都道府県・年次別 －昭和25・30・35・40・45・50・55・60・平成2・7年－",
        "valueColumn": "離婚に関する統計(人口動態統計特殊報告)/-昭和25・30・35・40・45・50・55・60・平成2・7年-",
        "dataYear": "1950〜1995年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450013.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric divorce-rate-per-married-women --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric divorce-rate-per-married-women --src-dir /tmp/stats47-estat-files --write-local --out /tmp/divorce-rate-per-married-women.json"
      }
    },
    "displayName": "厚生労働省「人口動態統計」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450013"
  },
  "seriesEnd": {
    "lastYear": 1995,
    "reason": "都道府県別の有配偶離婚率は、1999年度の特殊報告が e-Stat にある最後の回である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [1950, 1955, 1960, 1965, 1970, 1975, 1980, 1985, 1990, 1995]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "vital-statistics",
  "isActive": false
};
