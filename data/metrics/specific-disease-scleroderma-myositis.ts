import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const specificDiseaseSclerodermaMyositis: MetricConfig = {
  "key": "specific-disease-scleroderma-myositis",
  "title": "強皮症・皮膚筋炎・多発性筋炎で特定疾患の受給者証を持つ人の数",
  "unit": "人",
  "category": "socialsecurity",
  "description": "強皮症・皮膚筋炎・多発性筋炎で、国の特定疾患治療研究事業の医療費の助成を受けるための受給者証を持つ人の数。",
  "note": "2015年に指定難病の制度へ変わる前の制度の値で、認定の基準が今の制度とは異なる。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「地域保健事業報告（保健所運営報告）」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450030",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "強皮症・皮膚筋炎・多発性筋炎で特定疾患の受給者証を持つ人の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450030",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000002384186",
        "table": "33_特定疾患医療受給者証を所持している人の数，対象疾患・性×都道府県ー１３大都市・中核市（再掲）別",
        "valueColumn": "平成10年度末現在/特定疾患医療受給者証を所持している人の数,対象疾患・性×都道府県ー13大都市・中核市(再掲)別/強皮症、皮膚筋炎及び多発性筋炎/総数",
        "dataYear": "1997〜1998年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450030 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric specific-disease-scleroderma-myositis --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric specific-disease-scleroderma-myositis --src-dir /tmp/stats47-estat-files --write-local --out /tmp/specific-disease-scleroderma-myositis.json"
      }
    },
    "displayName": "厚生労働省「地域保健事業報告（保健所運営報告）」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450030"
  },
  "seriesEnd": {
    "lastYear": 1998,
    "reason": "地域保健事業報告は1999年度から地域保健・老人保健事業報告に統合され、e-Stat の表計算ファイルは1998年度まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1997,
    "to": 1998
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
  "surveyId": "public-health-center-report",
  "isActive": false
};
