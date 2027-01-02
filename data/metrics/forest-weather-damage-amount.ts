import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const forestWeatherDamageAmount: MetricConfig = {
  "key": "forest-weather-damage-amount",
  "title": "風や雪などの災害による森林の被害額",
  "unit": "千円",
  "category": "safetyenvironment",
  "description": "風害・水害・雪害・干害・凍害・潮害など、気象災害による森林の被害額の合計。",
  "note": "保険に入っていない森林も含む県内の被害。年度は統計書の年度で示した。災害の有無で年ごとに大きく変わる。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「森林国営保険事業統計書」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00501006",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "風や雪などの災害による森林の被害額の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00501006",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031359827",
        "table": "附録_1_森林災害被害状況_森林気象災害 都道府県別総括",
        "valueColumn": "気象災害合計/被害額/千円",
        "dataYear": "2003〜2014年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00501006 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric forest-weather-damage-amount --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric forest-weather-damage-amount --src-dir /tmp/stats47-estat-files --write-local --out /tmp/forest-weather-damage-amount.json"
      }
    },
    "displayName": "農林水産省「森林国営保険事業統計書」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00501006"
  },
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "この事業統計書の統計表は2014年度 (平成26年度) の版を最後に e-Stat に無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2014
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "national-forest-insurance-statistics",
  "isActive": false
};
