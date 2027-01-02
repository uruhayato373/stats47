import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const workInjuryBenefitTotalAmount: MetricConfig = {
  "key": "work-injury-benefit-total-amount",
  "title": "労災保険が支払った給付の総額",
  "unit": "円",
  "category": "socialsecurity",
  "description": "仕事中や通勤中のけが・病気・死亡に対して、労災保険が1年度に支払った給付（治療費・休業・障害・遺族・年金・介護・葬儀など）をすべて合わせた金額。",
  "note": "県は、給付を決めた労働局で分ける。上乗せの特別支給金は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「労働者災害補償保険事業年報」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450582",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "労災保険が支払った給付の総額の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450582",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040270712",
        "table": "6_6-2",
        "valueColumn": "支払状況(都道府県別、給付種類別)/合計/金額/円",
        "dataYear": "2018〜2024年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450582.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric work-injury-benefit-total-amount --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric work-injury-benefit-total-amount --src-dir /tmp/stats47-estat-files --write-local --out /tmp/work-injury-benefit-total-amount.json"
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
    "from": 2018,
    "to": 2024
  },
  "yearFormat": "fiscal",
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
  "surveyId": "workers-compensation-annual-report",
  "isActive": false
};
