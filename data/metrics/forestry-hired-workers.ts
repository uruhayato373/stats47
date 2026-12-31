import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const forestryHiredWorkers: MetricConfig = {
  key: 'forestry-hired-workers',
  title: '林業経営体の雇用者数',
  description: '林業経営体の雇用者数を都道府県別に比較する。',
  note: "調査年の2月1日現在の林業経営体調査・確報。原表の都道府県別経営体集計で、作業場所や労働者の居住県別ではない。保有山林3ha以上で森林経営計画又は過去5年間の継続施業等を満たす者、又は育林・素材生産の受託等（素材生産は過去1年間200m³以上）が対象。すべての森林所有者ではない。過去1年間の常雇いと臨時雇い（手間替え・ゆい・無償の手伝いを含む）の経営体ごとの実人数合計。複数経営体間で重複を除いた個人数ではなく、年間延べ人日でもない。",
  unit: '人',
  category: 'agriculture',
  source: {
    kind: 'external',
    fetcherKey: 'manual',
    displayName: '農林水産省「2025年農林業センサス」',
    url: 'https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040483807',
    config: {
      source: {
        name: '農林水産省「2025年農林業センサス」',
        url: 'https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040483807',
      },
      provenance: {
        url: 'https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040483807',
        table: 'Ⅲ7',
        valueColumn: 'Excel column 5; rows31..77',
        dataYear: '2025年2月1日調査',
        accessedAt: '2026-09-10',
        sourceSha256:
          '0a2c8713b7a1077c06033c4fdbcb8d88ba0199ee63e94b1d776ff2afc2384a08',
        extraction:
          'SHA固定原表から対象・単位・47県を検証して抽出。年齢・産婦人科系のみ同一原表の排他的区分を合算。',
        verification:
          '重複・欠測・行列・対象年、全県と公式合計、年齢と診療科の総数一致を検査。県別産出額は別対象の全国表へ比較しない。',
        restore:
          'node --env-file=apps/web/.env.development --import tsx .claude/scripts/themes/ingest-forestry-medical-core.mjs --write-local',
        definitionUrl:
          'https://www.e-stat.go.jp/stat-search/file-download?statInfId=000040483732&fileKind=2',
        releaseStatus: 'final',
        sheet: 'Ⅲ7',
        prefectureRows: [31, 77],
        nationalRow: 10,
        column: 5,
      },
    },
  },
  "supplementalSources": [
    {
      "years": [
        2010,
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003168896",
        "cdCat01": "002",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003168896"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001926090",
        "cdCat02": "002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001926090"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  entities: ['prefecture'],
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  years: {
    "years": [
      2010,
      2015,
      2020,
      2025
    ]
  },
  yearFormat: 'calendar',
  display: {
    conversionFactor: 1,
    decimalPlaces: 0,
  },
  isActive: true,
};
