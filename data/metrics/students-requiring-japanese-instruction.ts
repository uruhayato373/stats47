import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const studentsRequiringJapaneseInstruction: MetricConfig = {
  key: "students-requiring-japanese-instruction",
  title: "日本語指導が必要な児童生徒数",
  subtitle: "外国籍・日本国籍の合計（公立学校）",
  description:
    "公立学校に在籍し、日本語で日常会話が十分にできない、または学年相当の学習言語能力が不足して学習活動への参加に支障がある児童生徒の人数。",
  note: "調査年の5月1日現在。外国籍と日本国籍の公表値を都道府県ごとに合算。",
  unit: "人",
  category: "educationsports",
  source: {
    kind: "external",
    fetcherKey: "manual",
    config: {
      source: {
        name: "文部科学省「日本語指導が必要な児童生徒の受入状況等に関する調査」令和7年度",
        url: "https://www.mext.go.jp/b_menu/houdou/31/09/1421569_00007.htm",
        license: "政府標準利用規約に基づき、出典を表示して利用",
      },
      description:
        "令和7年度の都道府県別集計について、外国籍と日本国籍の「合計」列を都道府県ごとに合算した公立学校在籍者数。",
      provenance: {
        publicationIndexUrl: "https://www.mext.go.jp/b_menu/houdou/31/09/1421569_00007.htm",
        url: "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040478842",
        table:
          "都道府県別 日本語指導が必要な外国籍の児童生徒の在籍人数 / 日本国籍の児童生徒の在籍人数（公立）",
        valueColumn: "令和7年度 合計（外国籍と日本国籍を合算）",
        dataYear: "令和7年度（2025年5月1日現在）",
        accessedAt: "2026-12-24",
        extraction:
          "e-StatのExcel 2ファイル（1-1-3・1-1-7）をSHA-256で照合し、令和7年度の合計列を読む（packages/ops/src/open-data/ingest-source-files.mjs）。",
        verification:
          "47都道府県の合計が、外国籍73,313人・日本国籍11,446人の公表合計と一致することを確認。",
        restore:
          "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric students-requiring-japanese-instruction --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric students-requiring-japanese-instruction --src-dir /tmp/stats47-source-files --write-local --out /tmp/students-requiring-japanese-instruction.json",
      },
    },
    displayName: "文部科学省",
    url: "https://www.mext.go.jp/b_menu/houdou/31/09/1421569_00007.htm",
  },
  "supplementalSources": [
    {
      "years": [
        2012,
        2014,
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003328490",
        "cdTab": "010",
        "cdCat01": "010",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "010",
            "020"
          ]
        },
        "displayName": "日本語指導が必要な児童生徒の受入状況等に関する調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003328490"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  entities: ["prefecture"],
  years: {
    "years": [
      2012,
      2014,
      2016,
      2025
    ]
  },
  yearFormat: "fiscal",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  display: {
    conversionFactor: 1,
    decimalPlaces: 0,
  },
  calculation: { isCalculated: false },
  surveyId: "japanese-language-instruction-survey",
  isActive: true,
};
