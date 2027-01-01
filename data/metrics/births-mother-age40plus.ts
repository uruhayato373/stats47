import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const birthsMotherAge40plus: MetricConfig = {
  key: 'births-mother-age40plus',
  title: '母が40歳以上の出生数',
  subtitle: "子の住所地別・確定数",
  description: '母が40歳以上の出生数を子の住所地の都道府県別に比較する。',
  note: "各年1〜12月に日本で発生した日本人の出生の確定数。男女計、地域は子の住所であり出産施設の所在地ではない。日本における外国人の出生や、外国で発生した日本人の出生はこの系列に含めない。2024年の全国は住所が外国の18人を含むため47県合計と異なる。2024年の母の年齢不詳12人を原典記録に保持し、年齢別5区分には含めない。出生順位は同じ母親がこれまでに生んだ出生子を数えた順序であり、第1子、第2子、第3子以降は重複しない。出生数の内訳であり年齢別出生率や母親の人数ではない。",
  unit: '人',
  category: 'population',
  source: {
    kind: 'estat',
    statsDataId: '0003411631',
    cdTab: '10040',
    cdCat02: '00100',
    displayName: '人口動態統計',
    url: 'https://www.e-stat.go.jp/dbview?sid=0003411631',
    axisSum: {
      axis: 'cat01',
      codes: ['00280', '00300', '00310'],
    },
  },
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003402674",
        "cdTab": "20110",
        "cdCat02": "100",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "170",
            "180",
            "190"
          ]
        },
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003402674"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003402683",
        "cdTab": "20110",
        "cdCat02": "100",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "170",
            "180",
            "190"
          ]
        },
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003402683"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003402691",
        "cdTab": "20110",
        "cdCat02": "100",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "170",
            "180",
            "190"
          ]
        },
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003402691"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1995
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003402699",
        "cdTab": "20110",
        "cdCat02": "100",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "170",
            "180",
            "190"
          ]
        },
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003402699"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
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
      1995,
      2000,
      2005,
      2010,
      2014,
      2015,
      2016,
      2017,
      2018,
      2019,
      2020,
      2021,
      2022,
      2023,
      2024
    ]
  },
  yearFormat: 'calendar',
  display: {
    conversionFactor: 1,
    decimalPlaces: 0,
  },
  isActive: true,
};
