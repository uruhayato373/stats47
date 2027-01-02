import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const sdgsPromotingMunicipalityShare: MetricConfig = {
  "key": "sdgs-promoting-municipality-share",
  "title": "SDGsの達成に取り組む自治体の割合",
  "unit": "％",
  "category": "administrativefinancial",
  "description": "県と県内の市区町村のうち、SDGs（持続可能な開発目標）の達成に向けた取り組みを進めていると答えた自治体の割合。",
  "note": "内閣府が自治体に聞いたアンケートの値。分母は県と県内のすべての市区町村の数で、答えなかった自治体は取り組んでいない側に入る。市区町村の数が少ない県では、1つの自治体の違いで割合が大きく動く。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "内閣府「SDGsに関する全国アンケート調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00100502",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "SDGsの達成に取り組む自治体の割合の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00100502",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040555770",
        "table": "都道府県別 地方創生SDGｓ達成の取組を推進している自治体割合",
        "valueColumn": "都道府県別推進自治体割合/2026年度/推進している自治体数及び割合/割合",
        "dataYear": "2020〜2026年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00100502.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric sdgs-promoting-municipality-share --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric sdgs-promoting-municipality-share --src-dir /tmp/stats47-estat-files --write-local --out /tmp/sdgs-promoting-municipality-share.json"
      }
    },
    "displayName": "内閣府「SDGsに関する全国アンケート調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00100502"
  },
  "seriesEnd": {
    "lastYear": 2026,
    "reason": "2026年度の調査が最新"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2026
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "sdgs-local-government-survey",
  "isActive": false
};
