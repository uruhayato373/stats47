import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const afterSchoolClubRegisteredChildren: MetricConfig = {
  "key": "after-school-club-registered-children",
  "title": "放課後児童クラブの登録児童数",
  "description": "放課後児童クラブ (学童保育) に登録している児童の数 (5月1日現在)。各都道府県から報告された放課後児童クラブの実施状況の集計で、指定都市・中核市を含む県全体の値。",
  "note": "市町村が把握する放課後児童健全育成事業のクラブの登録児童数。毎年5月1日現在。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "こども家庭庁「放課後児童健全育成事業（放課後児童クラブ）の実施状況」",
        "url": "https://www.cfa.go.jp/policies/kosodateshien/houkago-jidou",
        "license": "公共データ利用規約 (第1.0版)。出典の記載が必要"
      },
      "description": "各都道府県から報告された放課後児童クラブの実施状況の集計で、指定都市・中核市を含む県全体の値。47都道府県の和は各年の総合計 (2022年 1,392,158人・2023年 1,457,384人・2024年 1,519,952人・2025年 1,570,645人) と一致する。",
      "provenance": {
        "pdfUrl": "https://www.cfa.go.jp/assets/contents/node/basic_page/field_ref_resources/69799c33-85cb-44f6-8c70-08ed3a292ab5/c253a682/20251222_policies_kosodateshien_houkago-jidou_80.pdf",
        "url": "https://www.cfa.go.jp/assets/contents/node/basic_page/field_ref_resources/69799c33-85cb-44f6-8c70-08ed3a292ab5/c253a682/20251222_policies_kosodateshien_houkago-jidou_80.pdf",
        "table": "放課後児童クラブ登録児童数（都道府県・指定都市・中核市別 対前年入り）",
        "pdfPage": 31,
        "valueColumn": "当年と前年",
        "dataYear": "2022〜2025年 (各年5月1日現在)。2022年は令和5年の報告書の「令和4年」列",
        "accessedAt": "2026-12-17",
        "extraction": "pdftotext -layout で令和5〜7年の報告書をテキスト化し、packages/ops/src/open-data/lib/parse-after-school-clubs.mjs が都道府県・指定都市・中核市の行を取り出して、市の値を所在する県へ足す。",
        "verification": "小計・総合計が行の和と一致。前後の報告書で重なる年の値も47県すべてで一致。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-after-school-clubs.mjs --write-local (3つの PDF の URL と SHA-256 は SOURCES に固定)"
      }
    },
    "displayName": "こども家庭庁「放課後児童健全育成事業（放課後児童クラブ）の実施状況」",
    "url": "https://www.cfa.go.jp/policies/kosodateshien/houkago-jidou"
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 2022,
    "to": 2025,
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
  },
  "surveyId": "after-school-club-status-report",
  "isActive": true,
};
