import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const afterSchoolClubWaitingChildren: MetricConfig = {
  "key": "after-school-club-waiting-children",
  "title": "放課後児童クラブの待機児童数",
  "subtitle": "総数",
  "description": "放課後児童クラブ (学童保育) の利用を申し込んだが利用できなかった児童の数 (5月1日現在)。各都道府県から報告された放課後児童クラブの実施状況の集計で、指定都市・中核市を含む県全体の値。",
  "note": "待機児童は、利用を申し込んだが、調査日に利用 (登録) できなかった児童。ほかのクラブを利用している児童、保護者の私的な理由で特定のクラブを希望して待っている児童は含まない。対象とする児童の範囲は自治体が地域の需要に応じて定めている。毎年5月1日現在。",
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
      "description": "各都道府県から報告された放課後児童クラブの実施状況の集計で、指定都市・中核市を含む県全体の値。47都道府県の和は各年の総合計 (2022年 15,180人・2023年 16,276人・2024年 17,686人・2025年 16,330人) と一致する。",
      "provenance": {
        "pdfUrl": "https://www.cfa.go.jp/assets/contents/node/basic_page/field_ref_resources/69799c33-85cb-44f6-8c70-08ed3a292ab5/c253a682/20251222_policies_kosodateshien_houkago-jidou_80.pdf",
        "url": "https://www.cfa.go.jp/assets/contents/node/basic_page/field_ref_resources/69799c33-85cb-44f6-8c70-08ed3a292ab5/c253a682/20251222_policies_kosodateshien_houkago-jidou_80.pdf",
        "table": "利用できなかった児童数（待機児童数）（都道府県・指定都市・中核市別 対前年入り）",
        "pdfPage": 32,
        "valueColumn": "当年と前年",
        "dataYear": "2022〜2025年 (各年5月1日現在)。2022年は令和5年の報告書の「令和4年」列",
        "accessedAt": "2026-12-17",
        "extraction": "pdftotext -layout で令和5〜7年の報告書をテキスト化し、packages/ops/src/open-data/lib/parse-after-school-clubs.mjs が都道府県・指定都市・中核市の行を取り出して、市の値を所在する県へ足す。",
        "verification": "小計・総合計が行の和と一致。2023〜2025年は、同じ報告書の待機児童マップ (指定都市・中核市を含む都道府県別の値) と47県すべてで一致。前後の報告書で重なる年の値も47県すべてで一致。",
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
    "colorScheme": "interpolateReds",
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
