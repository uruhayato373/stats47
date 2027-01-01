import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const designatedMuseumVisitors: MetricConfig = {
  key: 'designated-museum-visitors',
  title: '指定施設の入館者数',
  subtitle: '博物館法第31条・美術博物館等を含む',
  description: '指定施設の入館者数を所在地の都道府県別に比較する。',
  note: '社会教育調査の確定値による1年度間の入館者数。2007・2010年度は千人単位で公表された値。2014年度までは旧制度の「博物館相当施設」。施設所在地の都道府県別で、美術博物館のほか総合・科学・歴史博物館や動植物園・水族館等を含む。実人数や住民の利用率ではなく、特別展は内数。登録博物館・指定施設・博物館類似施設を区別し、美術館だけの入館者数とは呼ばない。既存の施設数とは対象年・法的区分を揃えるまで1施設当たり値を作らない。',
  unit: '人',
  category: 'educationsports',
  source: {
    kind: 'external',
    fetcherKey: 'manual',
    displayName: '社会教育調査',
    url: 'https://www.e-stat.go.jp/stat-search/file-download?statInfId=000040439522&fileKind=0',
    config: {
      source: {
        name: '社会教育調査',
        url: 'https://www.e-stat.go.jp/stat-search/file-download?statInfId=000040439522&fileKind=0',
      },
      provenance: {
        url: 'https://www.e-stat.go.jp/stat-search/file-download?statInfId=000040439522&fileKind=0',
        sourceSha256:
          '368fb0c27c381eb9cab419415ae43e46f50bd1fb80e2ef2533f8024225f50e3d',
        publicationIndexUrl:
          'https://www.mext.go.jp/b_menu/toukei/chousa02/shakai/kekka/k_detail/2024.htm',
        table: '113 博物館の入館者数（都道府県別）',
        valueColumn: '113!I22:I68（指定施設・入館者総数）',
        dataYear: '2023年度',
        accessedAt: '2026-09-10',
        extraction:
          'SHA固定XLSXの県名列Bを47県と照合し、法的区分別の入館者総数を抽出。設置者別行と所在地別行を混ぜない。',
        verification:
          '47県一意・欠測0・整数・各列47県計=全国。登録+指定=博物館総数、特別展<=総数、設置者別全国計=県別全国計を検査。',
        restore:
          'node --import tsx .claude/scripts/themes/ingest-education-core.mjs --write-local',
        releaseStatus: 'final',
        geography: '施設・学校所在地の都道府県',
        periodStart: '2023-04-01',
        periodEnd: '2024-03-31',
        surveyYear: '2024',
        releasedAt: '2026-03-27',
        governmentStatisticsCode: '00400004',
        sourceUnit: '人',
        definitionUrl:
          'https://www.mext.go.jp/content/20240821-mxt_chousa01-000037636_05.pdf',
        definitionSha256:
          '1386cdccc82de849e0320473f176353588ea3d44fcd522c12936daf70af9feb3',
        definitionPages: [3, 6],
      },
    },
  },
  "supplementalSources": [
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003348798",
        "cdCat01": "075",
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003348798"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003079904",
        "cdTab": "270",
        "cdCat02": "070",
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079904"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "valueScale": 1000
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003021762",
        "cdCat02": "070",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003021762"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "valueScale": 1000
    }
  ],
  entities: ['prefecture'],
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  years: {
    "years": [
      2007,
      2010,
      2014,
      2023
    ]
  },
  yearFormat: 'fiscal',
  display: {
    conversionFactor: 1,
    decimalPlaces: 0,
  },
  isActive: true,
};
